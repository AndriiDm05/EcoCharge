import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

import {
    CalendarDays,
    MapPin,
    Clock,
    XCircle,
} from "lucide-react";

import type { Reservation } from "../types/reservation";

import { formatDateTime } from "../utils/date";

interface Props {
    reservations: Reservation[];
    cancellingId: number | null;
    onCancel: (id: number) => Promise<void>;
}

export default function ReservationList({
    reservations,
    cancellingId,
    onCancel,
}: Props) {
    const { t } = useTranslation();
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        const interval = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => window.clearInterval(interval);
    }, []);

    return (
        <article className="card reservation-list-card">
            <div className="section-title">
                <div className="section-icon">
                    <CalendarDays size={23} />
                </div>

                <div>
                    <h2>{t("reservations.list.title")}</h2>
                    <p>{t("reservations.list.description")}</p>
                </div>
            </div>

            {reservations.length === 0 ? (
                <div className="empty-message">
                    <CalendarDays size={32} />

                    <p>{t("reservations.list.empty")}</p>
                </div>
            ) : (
                <div className="reservation-list">
                    {reservations.map((reservation) => {
                        const isCompleted =
                            new Date(reservation.endTime).getTime() <= now;

                        const status = reservation.isCancelled
                            ? "cancelled"
                            : isCompleted
                                ? "completed"
                                : "confirmed";

                        return (
                            <div
                                className="reservation-item"
                                key={reservation.id}
                            >
                                <div className="reservation-item-header">
                                    <h3>
                                        {reservation.chargerName}
                                    </h3>

                                    <span className={`status ${status}`}>
                                        {t(`reservations.list.status.${status}`)}
                                    </span>
                                </div>

                                <div className="reservation-detail">
                                    <MapPin size={15} />
                                    {reservation.location}
                                </div>

                                <div className="reservation-detail">
                                    <Clock size={15} />

                                    <div>
                                        <p>
                                            {formatDateTime(
                                                reservation.startTime
                                            )}
                                        </p>

                                        <p>
                                            — {formatDateTime(
                                                reservation.endTime
                                            )}
                                        </p>
                                    </div>
                                </div>

                                {!reservation.isCancelled && (
                                    <button
                                        className="cancel-button"
                                        disabled={cancellingId !== null}
                                        onClick={() => {
                                            if (
                                                window.confirm(
                                                    t("reservations.list.confirmCancel")
                                                )
                                            ) {
                                                void onCancel(
                                                    reservation.id
                                                );
                                            }
                                        }}
                                    >
                                        <XCircle size={16} />

                                        {cancellingId === reservation.id
                                            ? t("reservations.list.cancelling")
                                            : t("reservations.list.cancel")}
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </article>
    );
}