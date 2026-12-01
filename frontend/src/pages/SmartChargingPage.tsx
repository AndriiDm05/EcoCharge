import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
    Clock,
    Search,
    Leaf,
    CalendarDays,
    ArrowRight,
    RefreshCw,
    Info,
} from "lucide-react";

import { energyService } from "../services/energyService";
import { getErrorMessage } from "../services/api";
import { formatDate, formatTime } from "../utils/date";

import type { ChargingWindow } from "../types/energy";

import "../styles/smart-charging.css";

const DURATIONS = [1, 2, 3, 4, 5, 6];

export default function SmartChargingPage() {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();

    const [hours, setHours] = useState(3);
    const [result, setResult] = useState<ChargingWindow | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const locale =
        i18n.resolvedLanguage === "pl"
            ? "pl-PL"
            : "en-GB";

    const numberFormatter = new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });

    function selectDuration(duration: number) {
        setHours(duration);
        setResult(null);
        setError("");
    }

    async function findBestWindow() {
        setLoading(true);
        setError("");
        setResult(null);

        try {
            const data = await energyService.getBestWindow(hours);

            setResult(data);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    function bookWindow() {
        if (!result) {
            return;
        }

        const params = new URLSearchParams({
            startTime: result.from,
            hours: result.hours.toString(),
        });

        navigate(`/reservations?${params.toString()}`);
    }

    return (
        <section className="smart-charging">
            <header className="page-header">
                <span className="eyebrow">
                    {t("smartCharging.eyebrow")}
                </span>

                <h1>{t("smartCharging.title")}</h1>

                <p>{t("smartCharging.description")}</p>
            </header>

            <div className="card duration-card">
                <div className="section-title">
                    <div className="section-icon">
                        <Clock size={24} />
                    </div>

                    <div>
                        <h2>{t("smartCharging.duration")}</h2>

                        <p>
                            {t("smartCharging.durationDescription")}
                        </p>
                    </div>
                </div>

                <div className="duration-grid">
                    {DURATIONS.map((duration) => (
                        <button
                            key={duration}
                            type="button"
                            disabled={loading}
                            aria-label={t("common.hour", { count: duration })}
                            aria-pressed={hours === duration}
                            className={`duration-option ${
                                hours === duration
                                    ? "selected"
                                    : ""
                            }`}
                            onClick={() =>
                                selectDuration(duration)
                            }
                        >
                            <strong>{duration}</strong>

                            <span>
                                {t("smartCharging.hour", {
                                    count: duration,
                                })}
                            </span>
                        </button>
                    ))}
                </div>

                <button
                    className="button button-primary"
                    onClick={findBestWindow}
                    disabled={loading}
                >
                    {loading ? (
                        <RefreshCw
                            size={18}
                            className="spinning"
                        />
                    ) : (
                        <Search size={18} />
                    )}

                    {loading
                        ? t("smartCharging.analyzing")
                        : t("smartCharging.findWindow")}
                </button>
            </div>

            {error && (
                <div className="error-message" role="alert">
                    {t(error)}
                </div>
            )}

            {loading && (
                <div className="card loading-message" role="status">
                    <RefreshCw
                        size={26}
                        className="spinning"
                    />

                    <p>{t("smartCharging.searching")}</p>
                </div>
            )}

            {result && !loading && (
                <article className="card recommendation-card">
                    <div className="section-title">
                        <div className="section-icon">
                            <Leaf size={24} />
                        </div>

                        <div>
                            <h2>
                                {t("smartCharging.resultTitle")}
                            </h2>

                            <p>
                                {t("smartCharging.resultDescription")}
                            </p>
                        </div>
                    </div>

                    <div className="recommendation-score">
                        <strong>
                            {numberFormatter.format(
                                result.cleanEnergyPercentage
                            )}%
                        </strong>

                        <span>
                            {t("smartCharging.cleanEnergy")}
                        </span>

                        <div
                            className="energy-progress"
                            role="progressbar"
                            aria-label={t("smartCharging.cleanEnergy")}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={
                                result.cleanEnergyPercentage
                            }
                        >
                            <div
                                className="energy-progress-fill"
                                style={{
                                    width: `${Math.min(
                                        100,
                                        Math.max(
                                            0,
                                            result.cleanEnergyPercentage
                                        )
                                    )}%`,
                                }}
                            />
                        </div>
                    </div>

                    <div className="charging-window-grid">
                        <div className="window-time">
                            <span>
                                {t("smartCharging.startTime")}
                            </span>

                            <strong>
                                {formatTime(result.from)}
                            </strong>

                            <p>{formatDate(result.from)}</p>
                        </div>

                        <div className="window-arrow">
                            <ArrowRight size={24} />
                        </div>

                        <div className="window-time">
                            <span>
                                {t("smartCharging.endTime")}
                            </span>

                            <strong>
                                {formatTime(result.to)}
                            </strong>

                            <p>{formatDate(result.to)}</p>
                        </div>
                    </div>

                    <div className="window-duration">
                        <Clock size={17} />

                        <span>
                            {t("smartCharging.totalDuration")}{" "}
                            <strong>
                                {t("common.hour", {
                                    count: result.hours,
                                })}
                            </strong>
                        </span>
                    </div>

                    <button
                        className="button button-primary"
                        onClick={bookWindow}
                    >
                        <CalendarDays size={18} />

                        {t("smartCharging.bookWindow")}

                        <ArrowRight size={18} />
                    </button>
                </article>
            )}

            <div className="energy-information">
                <Info size={18} />

                <p>{t("smartCharging.information")}</p>
            </div>
        </section>
    );
}