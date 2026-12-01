import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
    RefreshCw,
    CheckCircle,
} from "lucide-react";

import ReservationForm from "../components/ReservationForm";
import ReservationList from "../components/ReservationList";
import ReservationCalendar from "../components/ReservationCalendar";

import { reservationService } from "../services/reservationService";
import { getErrorMessage } from "../services/api";

import type {
    Charger,
    Reservation,
    CalendarReservation,
    CreateReservation,
} from "../types/reservation";

import "../styles/reservations.css";

async function fetchReservationData() {
    const [chargers, reservations, calendar] =
        await Promise.all([
            reservationService.getChargers(),
            reservationService.getReservations(),
            reservationService.getCalendar(),
        ]);

    return {
        chargers,
        reservations,
        calendar,
    };
}

export default function ReservationsPage() {
    const { t } = useTranslation();
    const [searchParams] = useSearchParams();

    const initialStartTime =
        searchParams.get("startTime") ?? undefined;

    const initialHours = Number(searchParams.get("hours"));

    const [chargers, setChargers] = useState<Charger[]>([]);

    const [reservations, setReservations] =
        useState<Reservation[]>([]);

    const [calendar, setCalendar] =
        useState<CalendarReservation[]>([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [cancellingId, setCancellingId] =
        useState<number | null>(null);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        let active = true;

        fetchReservationData()
            .then((data) => {
                if (active) {
                    setChargers(data.chargers);
                    setReservations(data.reservations);
                    setCalendar(data.calendar);
                }
            })
            .catch((error: unknown) => {
                if (active) {
                    setError(getErrorMessage(error));
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    async function loadData() {
        const data = await fetchReservationData();

        setChargers(data.chargers);
        setReservations(data.reservations);
        setCalendar(data.calendar);
    }

    async function refreshData() {
        setLoading(true);
        setError("");

        try {
            await loadData();
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    async function createReservation(data: CreateReservation) {
        setSubmitting(true);
        setError("");
        setSuccess("");

        try {
            await reservationService.createReservation(data);

            setSuccess("reservations.created");

            try {
                await loadData();
            } catch {
                setError("reservations.createdRefreshError");
            }
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setSubmitting(false);
        }
    }

    async function cancelReservation(id: number) {
        setCancellingId(id);
        setError("");
        setSuccess("");

        try {
            await reservationService.cancelReservation(id);

            setSuccess("reservations.cancelled");

            try {
                await loadData();
            } catch {
                setError("reservations.cancelledRefreshError");
            }
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setCancellingId(null);
        }
    }

    return (
        <section className="reservations-page">
            <header className="page-header reservations-header">
                <div>
                    <span className="eyebrow">
                        {t("reservations.eyebrow")}
                    </span>

                    <h1>{t("reservations.title")}</h1>

                    <p>{t("reservations.description")}</p>
                </div>

                <button
                    className="button button-secondary"
                    onClick={refreshData}
                    disabled={
                        loading ||
                        submitting ||
                        cancellingId !== null
                    }
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "spinning" : ""}
                    />

                    {t("common.refresh")}
                </button>
            </header>

            {error && (
                <div className="error-message" role="alert">
                    {t(error)}
                </div>
            )}

            {success && (
                <div className="success-message" role="status">
                    <CheckCircle size={19} />
                    {t(success)}
                </div>
            )}

            {loading ? (
                <div className="card loading-message" role="status">
                    <RefreshCw
                        size={26}
                        className="spinning"
                    />

                    <p>{t("reservations.loading")}</p>
                </div>
            ) : (
                <>
                    <div className="reservations-grid">
                        {chargers.length > 0 ? (
                            <ReservationForm
                                key={searchParams.toString()}
                                chargers={chargers}
                                initialStartTime={initialStartTime}
                                initialHours={initialHours}
                                submitting={
                                    submitting ||
                                    cancellingId !== null
                                }
                                onSubmit={createReservation}
                            />
                        ) : (
                            <div className="card empty-message">
                                {t("reservations.noStations")}
                            </div>
                        )}

                        <ReservationList
                            reservations={reservations}
                            cancellingId={cancellingId}
                            onCancel={cancelReservation}
                        />
                    </div>

                    <ReservationCalendar
                        reservations={calendar}
                        chargers={chargers}
                    />
                </>
            )}
        </section>
    );
}