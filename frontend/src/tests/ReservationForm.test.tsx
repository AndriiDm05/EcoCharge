import {
    render,
    screen,
    fireEvent,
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

import ReservationForm from "../components/ReservationForm";

import type {
    Charger,
    CreateReservation,
} from "../types/reservation";

import i18n from "../i18n";
import { toDateTimeLocal } from "../utils/date";

const chargers: Charger[] = [
    {
        id: 1,
        name: "EcoCharge London Central",
        location: "London, UK",
        powerKw: 150,
    },
    {
        id: 2,
        name: "EcoCharge Manchester",
        location: "Manchester, UK",
        powerKw: 120,
    },
];

const onSubmit = vi.fn<
    (data: CreateReservation) => Promise<void>
>().mockResolvedValue(undefined);

const initialStartTime = "2026-12-02T10:00:00Z";

function renderForm(
    overrides: Partial<
        React.ComponentProps<typeof ReservationForm>
    > = {}
) {
    return render(
        <ReservationForm
            chargers={chargers}
            initialStartTime={initialStartTime}
            submitting={false}
            onSubmit={onSubmit}
            {...overrides}
        />
    );
}

function getChargerSelect() {
    return screen.getByLabelText(
        i18n.t("reservations.form.station")
    );
}

function getDurationSelect() {
    return screen.getByLabelText(
        i18n.t("reservations.form.duration")
    );
}

function getStartTimeInput() {
    return screen.getByLabelText(
        i18n.t("reservations.form.startTime")
    );
}

function getSubmitButton() {
    return screen.getByRole("button", {
        name: i18n.t("reservations.form.create"),
    });
}

beforeEach(() => {
    vi.setSystemTime(
        new Date("2026-11-30T10:00:00Z")
    );

    onSubmit.mockClear();
});

afterEach(() => {
    vi.useRealTimers();
});

describe("ReservationForm", () => {
    it("renders the reservation form", () => {
        renderForm();

        expect(
            screen.getByRole("heading", {
                name: i18n.t("reservations.form.title"),
            })
        ).toBeInTheDocument();

        expect(getChargerSelect()).toBeInTheDocument();
        expect(getDurationSelect()).toBeInTheDocument();
        expect(getStartTimeInput()).toBeInTheDocument();
        expect(getSubmitButton()).toBeInTheDocument();
    });

    it("renders all available charging stations", () => {
        renderForm();

        expect(
            screen.getByRole("option", {
                name: "EcoCharge London Central — 150 kW",
            })
        ).toBeInTheDocument();

        expect(
            screen.getByRole("option", {
                name: "EcoCharge Manchester — 120 kW",
            })
        ).toBeInTheDocument();
    });

    it("selects the first charger by default", () => {
        renderForm();

        expect(getChargerSelect()).toHaveValue("1");

        expect(
            screen.getByText("London, UK")
        ).toBeInTheDocument();
    });

    it("updates charger details when selection changes", async () => {
        const user = userEvent.setup();

        renderForm();

        await user.selectOptions(
            getChargerSelect(),
            "2"
        );

        expect(getChargerSelect()).toHaveValue("2");

        expect(
            screen.getByText("Manchester, UK")
        ).toBeInTheDocument();

        expect(
            screen.queryByText("London, UK")
        ).not.toBeInTheDocument();
    });

    it("selects three hours by default", () => {
        renderForm();

        expect(getDurationSelect()).toHaveValue("3");
    });

    it("renders all six duration options", () => {
        renderForm();

        const select =
            getDurationSelect() as HTMLSelectElement;

        expect(select.options).toHaveLength(6);

        expect(
            Array.from(select.options).map(
                (option) => option.value
            )
        ).toEqual(["1", "2", "3", "4", "5", "6"]);
    });

    it("accepts a recommended charging duration", () => {
        renderForm({
            initialHours: 5,
        });

        expect(getDurationSelect()).toHaveValue("5");
    });

    it.each([0, -1, 7, 2.5])(
        "falls back to three hours for invalid duration %s",
        (initialHours) => {
            renderForm({ initialHours });

            expect(getDurationSelect()).toHaveValue("3");
        }
    );

    it("prefills the recommended start time", () => {
        renderForm();

        expect(getStartTimeInput()).toHaveValue(
            toDateTimeLocal(initialStartTime)
        );
    });

    it("falls back to a valid date for invalid initial start time", () => {
        renderForm({
            initialStartTime: "invalid-date",
        });

        const input =
            getStartTimeInput() as HTMLInputElement;

        expect(input.value).not.toBe("");

        expect(
            new Date(input.value).getTime()
        ).toBeGreaterThan(Date.now());
    });

    it("submits a valid reservation", async () => {
        const user = userEvent.setup();

        renderForm();

        await user.click(getSubmitButton());

        expect(onSubmit).toHaveBeenCalledTimes(1);

        expect(onSubmit).toHaveBeenCalledWith({
            chargerId: 1,
            startTime: new Date(
                initialStartTime
            ).toISOString(),
            hours: 3,
        });
    });

    it("submits the selected charger and duration", async () => {
        const user = userEvent.setup();

        renderForm();

        await user.selectOptions(
            getChargerSelect(),
            "2"
        );

        await user.selectOptions(
            getDurationSelect(),
            "6"
        );

        await user.click(getSubmitButton());

        expect(onSubmit).toHaveBeenCalledWith({
            chargerId: 2,
            startTime: new Date(
                initialStartTime
            ).toISOString(),
            hours: 6,
        });
    });

    it("rejects reservations starting in the past", () => {
        const { container } = renderForm();

        fireEvent.change(getStartTimeInput(), {
            target: {
                value: toDateTimeLocal(
                    "2026-11-29T10:00:00Z"
                ),
            },
        });

        fireEvent.submit(
            container.querySelector("form")!
        );

        expect(onSubmit).not.toHaveBeenCalled();

        expect(
            screen.getByRole("alert")
        ).toHaveTextContent(
            i18n.t("reservations.form.futureStart")
        );
    });

    it("rejects an empty start time", () => {
        const { container } = renderForm();

        fireEvent.change(getStartTimeInput(), {
            target: {
                value: "",
            },
        });

        fireEvent.submit(
            container.querySelector("form")!
        );

        expect(onSubmit).not.toHaveBeenCalled();

        expect(
            screen.getByRole("alert")
        ).toHaveTextContent(
            i18n.t("reservations.form.futureStart")
        );
    });

    it("disables submission when no chargers are available", () => {
        renderForm({
            chargers: [],
        });

        expect(getSubmitButton()).toBeDisabled();
    });

    it("disables form controls while submitting", () => {
        renderForm({
            submitting: true,
        });

        expect(getChargerSelect()).toBeDisabled();
        expect(getDurationSelect()).toBeDisabled();
        expect(getStartTimeInput()).toBeDisabled();

        expect(
            screen.getByRole("button", {
                name: i18n.t(
                    "reservations.form.creating"
                ),
            })
        ).toBeDisabled();
    });

    it("displays the booking summary", () => {
        renderForm();

        expect(
            screen.getByText(
                i18n.t("reservations.form.summary")
            )
        ).toBeInTheDocument();
    });
});