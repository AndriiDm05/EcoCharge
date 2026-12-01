import { useState } from "react";
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";

import {
    CalendarPlus,
    RefreshCw,
    Info,
} from "lucide-react";

import type {
    Charger,
    CreateReservation,
} from "../types/reservation";

import {
    toDateTimeLocal,
    getDefaultStartTime,
    formatDateTime,
} from "../utils/date";

interface Props {
    chargers: Charger[];
    initialStartTime?: string;
    initialHours?: number;
    submitting: boolean;
    onSubmit: (data: CreateReservation) => Promise<void>;
}

export default function ReservationForm({
    chargers,
    initialStartTime,
    initialHours,
    submitting,
    onSubmit,
}: Props) {
    const { t } = useTranslation();

    const [chargerId, setChargerId] = useState(
        chargers[0]?.id ?? 0
    );

    const [startTime, setStartTime] = useState(
        initialStartTime
            ? toDateTimeLocal(initialStartTime) ||
              getDefaultStartTime()
            : getDefaultStartTime()
    );

    const [hours, setHours] = useState(
        initialHours &&
        Number.isInteger(initialHours) &&
        initialHours >= 1 &&
        initialHours <= 6
            ? initialHours
            : 3
    );

    const [validationError, setValidationError] = useState("");

    const selectedCharger = chargers.find(
        (charger) => charger.id === chargerId
    );

    const startDate = new Date(startTime);

    const validDate = !Number.isNaN(startDate.getTime());

    const endDate = new Date(
        startDate.getTime() + hours * 60 * 60 * 1000
    );

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setValidationError("");

        if (!selectedCharger) {
            setValidationError("reservations.form.selectStation");
            return;
        }

        const submittedStartDate = new Date(startTime);
        const currentTime = Date.now();

        if (
            Number.isNaN(submittedStartDate.getTime()) ||
            submittedStartDate.getTime() <= currentTime
        ) {
            setValidationError("reservations.form.futureStart");
            return;
        }

        if (!Number.isInteger(hours) || hours < 1 || hours > 6) {
            setValidationError("reservations.form.invalidDuration");
            return;
        }

        await onSubmit({
            chargerId,
            startTime: submittedStartDate.toISOString(),
            hours,
        });
    }

    return (
        <article className="card reservation-form-card">
            <div className="section-title">
                <div className="section-icon">
                    <CalendarPlus size={23} />
                </div>

                <div>
                    <h2>{t("reservations.form.title")}</h2>
                    <p>{t("reservations.form.description")}</p>
                </div>
            </div>

            <form
                className="reservation-form"
                onSubmit={handleSubmit}
            >
                <div className="form-field">
                    <label htmlFor="charger">
                        {t("reservations.form.station")}
                    </label>

                    <select
                        id="charger"
                        value={chargerId}
                        onChange={(event) =>
                            setChargerId(Number(event.target.value))
                        }
                        disabled={submitting}
                        required
                    >
                        {chargers.map((charger) => (
                            <option
                                key={charger.id}
                                value={charger.id}
                            >
                                {charger.name} — {charger.powerKw} kW
                            </option>
                        ))}
                    </select>
                </div>

                {selectedCharger && (
                    <div className="charger-details">
                        <span>{selectedCharger.location}</span>
                        <strong>{selectedCharger.powerKw} kW</strong>
                    </div>
                )}

                <div className="form-field">
                    <label htmlFor="startTime">
                        {t("reservations.form.startTime")}
                    </label>

                    <input
                        id="startTime"
                        type="datetime-local"
                        value={startTime}
                        min={toDateTimeLocal(new Date())}
                        onChange={(event) =>
                            setStartTime(event.target.value)
                        }
                        disabled={submitting}
                        required
                    />
                </div>

                <div className="form-field">
                    <label htmlFor="duration">
                        {t("reservations.form.duration")}
                    </label>

                    <select
                        id="duration"
                        value={hours}
                        onChange={(event) =>
                            setHours(Number(event.target.value))
                        }
                        disabled={submitting}
                    >
                        {[1, 2, 3, 4, 5, 6].map((hour) => (
                            <option key={hour} value={hour}>
                                {t("common.hour", { count: hour })}
                            </option>
                        ))}
                    </select>
                </div>

                {validDate && (
                    <div className="booking-summary">
                        <Info size={17} />

                        <div>
                            <strong>
                                {t("reservations.form.summary")}
                            </strong>

                            <p>
                                {t("reservations.form.start")}:{" "}
                                {formatDateTime(
                                    startDate.toISOString()
                                )}
                            </p>

                            <p>
                                {t("reservations.form.end")}:{" "}
                                {formatDateTime(
                                    endDate.toISOString()
                                )}
                            </p>
                        </div>
                    </div>
                )}

                {validationError && (
                    <div className="error-message" role="alert">
                        {t(validationError)}
                    </div>
                )}

                <button
                    type="submit"
                    className="button button-primary"
                    disabled={submitting || chargers.length === 0}
                >
                    {submitting ? (
                        <RefreshCw
                            size={18}
                            className="spinning"
                        />
                    ) : (
                        <CalendarPlus size={18} />
                    )}

                    {submitting
                        ? t("reservations.form.creating")
                        : t("reservations.form.create")}
                </button>
            </form>
        </article>
    );
}