import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";

import EnergyMixCard from "../components/EnergyMixCard";
import type { DailyEnergyMix } from "../types/energy";
import i18n from "../i18n";

vi.mock("recharts", () => ({
    ResponsiveContainer: () => (
        <div data-testid="energy-chart" />
    ),
    PieChart: () => null,
    Pie: () => null,
    Cell: () => null,
    Tooltip: () => null,
}));

const energy: DailyEnergyMix = {
    date: "2026-11-30",
    generationMix: {
        wind: 40,
        nuclear: 25,
        gas: 35,
        solar: 0,
    },
    cleanEnergyPercentage: 65,
    availableIntervals: 48,
    expectedIntervals: 48,
    isComplete: true,
};

function renderCard(
    overrides: Partial<DailyEnergyMix> = {},
    isBest = false
) {
    return render(
        <EnergyMixCard
            energy={{ ...energy, ...overrides }}
            label="Tomorrow"
            isBest={isBest}
        />
    );
}

describe("EnergyMixCard", () => {
    it("renders the day label and date", () => {
        renderCard();

        expect(
            screen.getByRole("heading", {
                name: "Tomorrow",
            })
        ).toBeInTheDocument();

        expect(
            screen.getByText("30 Nov 2026")
        ).toBeInTheDocument();
    });

    it("displays the clean energy percentage", () => {
        renderCard();

        expect(
            screen.getByText("65.0%")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Clean energy")
        ).toBeInTheDocument();
    });

    it("displays available energy sources", () => {
        renderCard();

        expect(screen.getByText("Wind"))
            .toBeInTheDocument();

        expect(screen.getByText("Nuclear"))
            .toBeInTheDocument();

        expect(screen.getByText("Gas"))
            .toBeInTheDocument();

        expect(screen.getByText("40.0%"))
            .toBeInTheDocument();

        expect(screen.getByText("25.0%"))
            .toBeInTheDocument();

        expect(screen.getByText("35.0%"))
            .toBeInTheDocument();
    });

    it("excludes energy sources with zero percentage", () => {
        renderCard();

        expect(
            screen.queryByText("Solar")
        ).not.toBeInTheDocument();
    });

    it("sorts energy sources by percentage", () => {
        const { container } = renderCard();

        const fuelRows = Array.from(
            container.querySelectorAll(".fuel-row")
        );

        expect(fuelRows).toHaveLength(3);

        expect(fuelRows[0]).toHaveTextContent("Wind");
        expect(fuelRows[1]).toHaveTextContent("Gas");
        expect(fuelRows[2]).toHaveTextContent("Nuclear");
    });

    it("marks the cleanest day", () => {
        renderCard({}, true);

        expect(
            screen.getByText("Cleanest day")
        ).toBeInTheDocument();
    });

    it("does not mark a regular day as the cleanest", () => {
        renderCard();

        expect(
            screen.queryByText("Cleanest day")
        ).not.toBeInTheDocument();
    });

    it("displays a warning for incomplete forecasts", () => {
        renderCard({
            availableIntervals: 24,
            isComplete: false,
        });

        expect(
            screen.getByText(
                "Partial data: 24/48 intervals available."
            )
        ).toBeInTheDocument();
    });

    it("does not display a warning for complete forecasts", () => {
        renderCard();

        expect(
            screen.queryByText(/Partial data/)
        ).not.toBeInTheDocument();
    });

    it("handles missing forecast data", () => {
        renderCard({
            generationMix: {},
            cleanEnergyPercentage: 0,
            availableIntervals: 0,
            isComplete: false,
        });

        expect(
            screen.getByText(
                "No energy forecast available."
            )
        ).toBeInTheDocument();

        expect(
            screen.queryByTestId("energy-chart")
        ).not.toBeInTheDocument();

        expect(
            screen.queryByText("0.0%")
        ).not.toBeInTheDocument();
    });

    it("translates energy sources into Polish", async () => {
        await i18n.changeLanguage("pl");

        renderCard();

        expect(
            screen.getByText("Energia wiatrowa")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Energia jądrowa")
        ).toBeInTheDocument();

        expect(
            screen.getByText("Gaz")
        ).toBeInTheDocument();

        expect(
            screen.getByText("65,0%")
        ).toBeInTheDocument();
    });

    it("uses the original name for unknown energy sources", () => {
        renderCard({
            generationMix: {
                customFuel: 100,
            },
        });

        expect(
            screen.getByText("customFuel")
        ).toBeInTheDocument();
    });
});