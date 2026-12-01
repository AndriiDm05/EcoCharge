import i18n from "../i18n";

function getLocale(): string {
    return i18n.resolvedLanguage === "pl"
        ? "pl-PL"
        : "en-GB";
}

export function formatDate(value: string): string {
    return new Intl.DateTimeFormat(getLocale(), {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Europe/London",
    }).format(new Date(value));
}

export function formatTime(value: string): string {
    return new Intl.DateTimeFormat(getLocale(), {
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
        timeZone: "Europe/London",
    }).format(new Date(value));
}

export function formatDateTime(value: string): string {
    return `${formatDate(value)}, ${formatTime(value)}`;
}

export function toDateTimeLocal(value: string | Date): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    const pad = (number: number) =>
        String(number).padStart(2, "0");

    return (
        `${date.getFullYear()}-` +
        `${pad(date.getMonth() + 1)}-` +
        `${pad(date.getDate())}T` +
        `${pad(date.getHours())}:` +
        `${pad(date.getMinutes())}`
    );
}

export function getDefaultStartTime(): string {
    const date = new Date();

    date.setMinutes(
        Math.ceil((date.getMinutes() + 1) / 30) * 30,
        0,
        0
    );

    return toDateTimeLocal(date);
}