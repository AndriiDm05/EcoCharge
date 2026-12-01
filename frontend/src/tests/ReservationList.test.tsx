import {
    render,
    screen,
    within,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach,
} from "vitest";

import ReservationList from "../components/ReservationList";

import type { Reservation } from "../types/reservation";

import { formatDateTime } from "../utils/date";
import i18n from "../i18n";

const reservation: Reservation = {
    id: 1,
    chargerId: 1,
    chargerName: "EcoCharge London Central",
    location: "London, UK",
    startTime: "2026-12-02T10:00:00Z",
    endTime: "2026-12-02T13:00:00Z",
    createdAt: "2026-11-30T10:00:00Z",
    isCancelled: false,
};

const secondReservation: Reservation = {
    ...reservation,
    id: 2,
    chargerId: 2,
    chargerName: "EcoCharge Manchester",
    location: "Manchester, UK",
};

const onCancel = vi.fn<
    (id: number) => Promise<void>
>().mockResolvedValue(undefined);

function renderList(
    overrides: Partial<
        React.ComponentProps<typeof ReservationList>
    > = {}
) {
    return render(
        <ReservationList
            reservations={[reservation]}
            cancellingId={null}
            onCancel={onCancel}
            {...overrides}
        />
    );
}

function getCancelButton() {
    return screen.getByRole("button", {
        name: i18n.t("reservations.list.cancel"),
    });
}

beforeEach(() => {
    vi.setSystemTime(
        new Date("2026-11-30T12:00:00Z")
    );

    onCancel.mockClear();
});

afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe("ReservationList", () => {
    it("renders the reservation list heading", () => {
        renderList();

        expect(
            screen.getByRole("heading", {
                name: i18n.t("reservations.list.title"),
            })
        ).toBeInTheDocument();
    });

    it("displays an empty state when there are no reservations", () => {
        renderList({
            reservations: [],
        });

        expect(
            screen.getByText(
                i18n.t("reservations.list.empty")
            )
        ).toBeInTheDocument();
    });

    it("displays charger name and location", () => {
        renderList();

        expect(
            screen.getByRole("heading", {
                name: reservation.chargerName,
            })
        ).toBeInTheDocument();

        expect(
            screen.getByText(reservation.location)
        ).toBeInTheDocument();
    });

    it("displays reservation start and end times", () => {
        renderList();

        expect(
            screen.getByText(
                formatDateTime(reservation.startTime)
            )
        ).toBeInTheDocument();

        expect(
            screen.getByText(
                `— ${formatDateTime(reservation.endTime)}`
            )
        ).toBeInTheDocument();
    });

    it("displays confirmed status for future reservations", () => {
        renderList();

        expect(
            screen.getByText(
                i18n.t(
                    "reservations.list.status.confirmed"
                )
            )
        ).toBeInTheDocument();
    });

    it("displays completed status for past reservations", () => {
        renderList({
            reservations: [
                {
                    ...reservation,
                    startTime: "2026-11-29T10:00:00Z",
                    endTime: "2026-11-29T13:00:00Z",
                },
            ],
        });

        expect(
            screen.getByText(
                i18n.t(
                    "reservations.list.status.completed"
                )
            )
        ).toBeInTheDocument();
    });

    it("displays cancelled status", () => {
        renderList({
            reservations: [
                {
                    ...reservation,
                    isCancelled: true,
                },
            ],
        });

        expect(
            screen.getByText(
                i18n.t(
                    "reservations.list.status.cancelled"
                )
            )
        ).toBeInTheDocument();
    });

    it("prioritizes cancelled status over completed status", () => {
        renderList({
            reservations: [
                {
                    ...reservation,
                    startTime: "2026-11-29T10:00:00Z",
                    endTime: "2026-11-29T13:00:00Z",
                    isCancelled: true,
                },
            ],
        });

        expect(
            screen.getByText(
                i18n.t(
                    "reservations.list.status.cancelled"
                )
            )
        ).toBeInTheDocument();

        expect(
            screen.queryByText(
                i18n.t(
                    "reservations.list.status.completed"
                )
            )
        ).not.toBeInTheDocument();
    });

    it("does not display cancel button for cancelled reservations", () => {
        renderList({
            reservations: [
                {
                    ...reservation,
                    isCancelled: true,
                },
            ],
        });

        expect(
            screen.queryByRole("button", {
                name: i18n.t(
                    "reservations.list.cancel"
                ),
            })
        ).not.toBeInTheDocument();
    });

    it("cancels a reservation after user confirmation", async () => {
        const user = userEvent.setup();

        const confirmMock = vi
            .spyOn(window, "confirm")
            .mockReturnValue(true);

        renderList();

        await user.click(getCancelButton());

        expect(confirmMock).toHaveBeenCalledWith(
            i18n.t("reservations.list.confirmCancel")
        );

        expect(onCancel).toHaveBeenCalledTimes(1);

        expect(onCancel).toHaveBeenCalledWith(
            reservation.id
        );
    });

    it("does not cancel when user rejects confirmation", async () => {
        const user = userEvent.setup();

        vi.spyOn(window, "confirm")
            .mockReturnValue(false);

        renderList();

        await user.click(getCancelButton());

        expect(onCancel).not.toHaveBeenCalled();
    });

    it("disables cancellation while a request is pending", () => {
        renderList({
            cancellingId: reservation.id,
        });

        expect(
            screen.getByRole("button", {
                name: i18n.t(
                    "reservations.list.cancelling"
                ),
            })
        ).toBeDisabled();
    });

    it("renders multiple reservations", () => {
        renderList({
            reservations: [
                reservation,
                secondReservation,
            ],
        });

        expect(
            screen.getByRole("heading", {
                name: reservation.chargerName,
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("heading", {
                name: secondReservation.chargerName,
            })
        ).toBeInTheDocument();
    });

    it("cancels the correct reservation from the list", async () => {
        const user = userEvent.setup();

        vi.spyOn(window, "confirm")
            .mockReturnValue(true);

        renderList({
            reservations: [
                reservation,
                secondReservation,
            ],
        });

        const heading = screen.getByRole("heading", {
            name: secondReservation.chargerName,
        });

        const item = heading.closest(
            ".reservation-item"
        ) as HTMLElement;

        await user.click(
            within(item).getByRole("button", {
                name: i18n.t(
                    "reservations.list.cancel"
                ),
            })
        );

        expect(onCancel).toHaveBeenCalledTimes(1);

        expect(onCancel).toHaveBeenCalledWith(2);
    });

    it("disables all cancel buttons during cancellation", () => {
        renderList({
            reservations: [
                reservation,
                secondReservation,
            ],
            cancellingId: 1,
        });

        const buttons = screen.getAllByRole("button");

        expect(buttons).toHaveLength(2);

        buttons.forEach((button) => {
            expect(button).toBeDisabled();
        });
    });

    it("displays reservation status in Polish", async () => {
        await i18n.changeLanguage("pl");

        renderList();

        expect(
            screen.getByText(
                i18n.t(
                    "reservations.list.status.confirmed"
                )
            )
        ).toBeInTheDocument();
    });
});