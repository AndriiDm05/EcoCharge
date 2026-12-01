import { useState } from "react";
import { useTranslation } from "react-i18next";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

import enGbLocale from "@fullcalendar/core/locales/en-gb";
import plLocale from "@fullcalendar/core/locales/pl";

import { CalendarRange } from "lucide-react";

import type {
    CalendarReservation,
    Charger,
} from "../types/reservation";

import { formatDateTime } from "../utils/date";

interface Props {
    reservations: CalendarReservation[];
    chargers: Charger[];
}

const COLORS = [
    "#059669",
    "#0ea5e9",
    "#8b5cf6",
    "#f59e0b",
];

function getChargerColor(chargerId: number): string {
    return COLORS[(chargerId - 1) % COLORS.length];
}

export default function ReservationCalendar({
    reservations,
    chargers,
}: Props) {
    const { t, i18n } = useTranslation();

    const [chargerFilter, setChargerFilter] = useState(0);

    const calendarLocale =
        i18n.resolvedLanguage === "pl"
            ? plLocale
            : enGbLocale;

    const filteredReservations = reservations.filter(
        (reservation) =>
            chargerFilter === 0 ||
            reservation.chargerId === chargerFilter
    );

    const events = filteredReservations.map((reservation) => ({
        id: reservation.id.toString(),
        title: reservation.chargerName,
        start: reservation.startTime,
        end: reservation.endTime,
        backgroundColor: getChargerColor(reservation.chargerId),
        borderColor: getChargerColor(reservation.chargerId),
    }));

    return (
        <article className="card calendar-card">
            <div className="calendar-header">
                <div className="section-title">
                    <div className="section-icon">
                        <CalendarRange size={23} />
                    </div>

                    <div>
                        <h2>{t("reservations.calendar.title")}</h2>

                        <p>
                            {t("reservations.calendar.description")}
                        </p>
                    </div>
                </div>

                <select
                    className="calendar-filter"
                    aria-label={t("reservations.calendar.filter")}
                    value={chargerFilter}
                    onChange={(event) =>
                        setChargerFilter(Number(event.target.value))
                    }
                >
                    <option value={0}>
                        {t("reservations.calendar.allStations")}
                    </option>

                    {chargers.map((charger) => (
                        <option
                            key={charger.id}
                            value={charger.id}
                        >
                            {charger.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="calendar-legend">
                {chargers.map((charger) => (
                    <div key={charger.id}>
                        <span
                            style={{
                                backgroundColor:
                                    getChargerColor(charger.id),
                            }}
                        />

                        {charger.name}
                    </div>
                ))}
            </div>

            <div className="calendar-wrapper">
                <FullCalendar
                    plugins={[
                        dayGridPlugin,
                        timeGridPlugin,
                        interactionPlugin,
                    ]}
                    initialView="timeGridWeek"
                    headerToolbar={{
                        left: "prev,next today",
                        center: "title",
                        right: "dayGridMonth,timeGridWeek,timeGridDay",
                    }}
                    events={events}
                    timeZone="local"
                    locale={calendarLocale}
                    firstDay={1}
                    nowIndicator={true}
                    allDaySlot={false}
                    slotDuration="00:30:00"
                    scrollTime="08:00:00"
                    height="auto"
                    editable={false}
                    eventTimeFormat={{
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                    }}
                    eventClick={(info) => {
                        const { title, start, end } = info.event;

                        if (start && end) {
                            window.alert(
                                `${title}\n\n` +
                                `${t("reservations.calendar.start")}: ${formatDateTime(
                                    start.toISOString()
                                )}\n` +
                                `${t("reservations.calendar.end")}: ${formatDateTime(
                                    end.toISOString()
                                )}`
                            );
                        }
                    }}
                />
            </div>
        </article>
    );
}