import {
    render,
    screen,
    waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { MemoryRouter, useLocation } from "react-router-dom";
import { AxiosError } from "axios";

import SmartChargingPage from "../pages/SmartChargingPage";
import { energyService } from "../services/energyService";
import type { ChargingWindow } from "../types/energy";

vi.mock("../services/energyService", () => ({
    energyService: {
        getBestWindow: vi.fn(),
    },
}));

const getBestWindowMock = vi.mocked(
    energyService.getBestWindow
);

const chargingWindow: ChargingWindow = {
    from: "2026-11-30T10:00:00Z",
    to: "2026-11-30T13:00:00Z",
    hours: 3,
    cleanEnergyPercentage: 85,
};

function LocationDisplay() {
    const location = useLocation();

    return (
        <div data-testid="current-location">
            {location.pathname}{location.search}
        </div>
    );
}

function renderPage() {
    return render(
        <MemoryRouter initialEntries={["/smart-charging"]}>
            <SmartChargingPage />
            <LocationDisplay />
        </MemoryRouter>
    );
}

describe("SmartChargingPage", () => {
    it("renders the page heading", () => {
        renderPage();

        expect(
            screen.getByRole("heading", {
                name: "Smart Charging",
            })
        ).toBeInTheDocument();
    });

    it("renders all six duration options", () => {
        renderPage();

        for (let hours = 1; hours <= 6; hours++) {
            expect(
                screen.getByRole("button", {
                    name: new RegExp(`^${hours}\\s+hours?$`),
                })
            ).toBeInTheDocument();
        }
    });

    it("selects three hours by default", () => {
        renderPage();

        expect(
            screen.getByRole("button", {
                name: /^3\s+hours$/,
            })
        ).toHaveAttribute("aria-pressed", "true");
    });

    it("allows changing the charging duration", async () => {
        const user = userEvent.setup();

        renderPage();

        const button = screen.getByRole("button", {
            name: /^5\s+hours$/,
        });

        await user.click(button);

        expect(button).toHaveAttribute(
            "aria-pressed",
            "true"
        );

        expect(
            screen.getByRole("button", {
                name: /^3\s+hours$/,
            })
        ).toHaveAttribute("aria-pressed", "false");
    });

    it("requests a charging window for the selected duration", async () => {
        const user = userEvent.setup();

        getBestWindowMock.mockResolvedValue({
            ...chargingWindow,
            hours: 5,
            to: "2026-11-30T15:00:00Z",
        });

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: /^5\s+hours$/,
            })
        );

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        expect(getBestWindowMock)
            .toHaveBeenCalledTimes(1);

        expect(getBestWindowMock)
            .toHaveBeenCalledWith(5);

        await screen.findByRole("heading", {
            name: "Recommended charging window",
        });
    });

    it("displays the recommended charging window", async () => {
        const user = userEvent.setup();

        getBestWindowMock.mockResolvedValue(
            chargingWindow
        );

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        expect(
            await screen.findByRole("heading", {
                name: "Recommended charging window",
            })
        ).toBeInTheDocument();

        expect(
            screen.getByText("85.0%")
        ).toBeInTheDocument();

        expect(
            screen.getByText("10:00")
        ).toBeInTheDocument();

        expect(
            screen.getByText("13:00")
        ).toBeInTheDocument();
    });

    it("displays the clean energy progress value", async () => {
        const user = userEvent.setup();

        getBestWindowMock.mockResolvedValue(
            chargingWindow
        );

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        const progress = await screen.findByRole(
            "progressbar"
        );

        expect(progress).toHaveAttribute(
            "aria-valuenow",
            "85"
        );

        expect(progress).toHaveAttribute(
            "aria-valuemin",
            "0"
        );

        expect(progress).toHaveAttribute(
            "aria-valuemax",
            "100"
        );
    });

    it("displays loading state while searching", async () => {
        const user = userEvent.setup();

        let resolveRequest!: (
            value: ChargingWindow
        ) => void;

        getBestWindowMock.mockReturnValue(
            new Promise<ChargingWindow>((resolve) => {
                resolveRequest = resolve;
            })
        );

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        expect(
            screen.getByRole("status")
        ).toBeInTheDocument();

        expect(
            screen.getByRole("button", {
                name: "Analyzing energy forecast...",
            })
        ).toBeDisabled();

        expect(
            screen.getByRole("button", {
                name: /^3\s+hours$/,
            })
        ).toBeDisabled();

        resolveRequest(chargingWindow);

        await waitFor(() => {
            expect(
                screen.queryByRole("status")
            ).not.toBeInTheDocument();
        });

        expect(
            screen.getByRole("heading", {
                name: "Recommended charging window",
            })
        ).toBeInTheDocument();
    });

    it("displays an error when the API request fails", async () => {
        const user = userEvent.setup();

        getBestWindowMock.mockRejectedValue(
            new Error("Request failed")
        );

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        expect(
            await screen.findByRole("alert")
        ).toBeInTheDocument();

        expect(
            screen.queryByRole("heading", {
                name: "Recommended charging window",
            })
        ).not.toBeInTheDocument();
    });

    it("displays a localized network error", async () => {
        const user = userEvent.setup();

        getBestWindowMock.mockRejectedValue(
            new AxiosError(
                "Network Error",
                "ERR_NETWORK"
            )
        );

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        const alert = await screen.findByRole("alert");

        expect(alert).not.toBeEmptyDOMElement();
        expect(alert).not.toHaveTextContent("errors.network");
    });

    it("clears the recommendation when duration changes", async () => {
        const user = userEvent.setup();

        getBestWindowMock.mockResolvedValue(
            chargingWindow
        );

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        await screen.findByRole("heading", {
            name: "Recommended charging window",
        });

        await user.click(
            screen.getByRole("button", {
                name: /^4\s+hours$/,
            })
        );

        expect(
            screen.queryByRole("heading", {
                name: "Recommended charging window",
            })
        ).not.toBeInTheDocument();
    });

    it("clears the error when duration changes", async () => {
        const user = userEvent.setup();

        getBestWindowMock.mockRejectedValue(
            new Error("Request failed")
        );

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        await screen.findByRole("alert");

        await user.click(
            screen.getByRole("button", {
                name: /^2\s+hours$/,
            })
        );

        expect(
            screen.queryByRole("alert")
        ).not.toBeInTheDocument();
    });

    it("navigates to reservations with the recommended window", async () => {
        const user = userEvent.setup();

        getBestWindowMock.mockResolvedValue(
            chargingWindow
        );

        renderPage();

        await user.click(
            screen.getByRole("button", {
                name: "Find best charging time",
            })
        );

        await user.click(
            await screen.findByRole("button", {
                name: "Book this charging window",
            })
        );

        const location =
            screen.getByTestId("current-location")
                .textContent ?? "";

        const url = new URL(
            location,
            "http://localhost"
        );

        expect(url.pathname).toBe("/reservations");

        expect(
            url.searchParams.get("startTime")
        ).toBe(chargingWindow.from);

        expect(
            url.searchParams.get("hours")
        ).toBe("3");
    });
});