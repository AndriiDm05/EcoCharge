import {
    describe,
    it,
    expect,
    vi,
    afterEach
} from "vitest";

import {
    formatDate,
    formatTime,
    formatDateTime,
    toDateTimeLocal,
    getDefaultStartTime
} from "../utils/date";

import i18n from "../i18n";

afterEach(() => {
    vi.useRealTimers();
});

describe("formatDate", () => {
    it("formats date in English", () => {
        expect(
            formatDate("2026-11-30T12:00:00Z")
        ).toBe("30 Nov 2026");
    });

    it("formats date in Polish", async () => {
        await i18n.changeLanguage("pl");

        expect(
            formatDate("2026-11-30T12:00:00Z")
        ).toBe("30 lis 2026");
    });

    it("handles date changes in UK summer time", () => {
        expect(
            formatDate("2026-07-15T23:30:00Z")
        ).toBe("16 Jul 2026");
    });
});

describe("formatTime", () => {
    it("formats UK winter time correctly", () => {
        expect(
            formatTime("2026-11-30T12:30:00Z")
        ).toBe("12:30");
    });

    it("formats UK summer time correctly", () => {
        expect(
            formatTime("2026-07-15T12:30:00Z")
        ).toBe("13:30");
    });

    it("formats midnight using 24-hour format", () => {
        expect(
            formatTime("2026-11-30T00:00:00Z")
        ).toBe("00:00");
    });

    it("handles timestamps with timezone offsets", () => {
        expect(
            formatTime("2026-11-30T15:30:00+02:00")
        ).toBe("13:30");
    });
});

describe("formatDateTime", () => {
    it("combines formatted date and time", () => {
        expect(
            formatDateTime("2026-11-30T12:30:00Z")
        ).toBe("30 Nov 2026, 12:30");
    });

    it("uses Polish localization", async () => {
        await i18n.changeLanguage("pl");

        expect(
            formatDateTime("2026-11-30T12:30:00Z")
        ).toBe("30 lis 2026, 12:30");
    });
});

describe("toDateTimeLocal", () => {
    it("formats a local date for datetime-local input", () => {
        const date = new Date(2026, 10, 30, 9, 5);

        expect(toDateTimeLocal(date)).toBe(
            "2026-11-30T09:05"
        );
    });

    it("accepts a local date string", () => {
        expect(
            toDateTimeLocal("2026-11-30T14:30:00")
        ).toBe("2026-11-30T14:30");
    });

    it("returns an empty string for invalid dates", () => {
        expect(toDateTimeLocal("invalid-date")).toBe("");
    });

    it("pads single-digit date and time values", () => {
        const date = new Date(2026, 0, 5, 8, 3);

        expect(toDateTimeLocal(date)).toBe(
            "2026-01-05T08:03"
        );
    });
});

describe("getDefaultStartTime", () => {
    it.each([
        [10, 15, "2026-11-30T10:30"],
        [10, 45, "2026-11-30T11:00"],
        [10, 0, "2026-11-30T10:30"],
        [10, 30, "2026-11-30T11:00"],
        [10, 59, "2026-11-30T11:00"],
        [23, 45, "2026-12-01T00:00"]
    ])(
        "rounds %i:%i to the next charging interval",
        (hours, minutes, expected) => {
            vi.useFakeTimers();

            vi.setSystemTime(
                new Date(2026, 10, 30, hours, minutes)
            );

            expect(getDefaultStartTime()).toBe(expected);
        }
    );
});