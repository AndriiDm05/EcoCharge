import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import {
    Zap,
    ArrowRight,
    RefreshCw,
    Leaf,
    Info,
} from "lucide-react";

import EnergyMixCard from "../components/EnergyMixCard";

import { energyService } from "../services/energyService";
import { getErrorMessage } from "../services/api";
import { DAY_LABELS } from "../constants/energy";

import type { DailyEnergyMix } from "../types/energy";

import "../styles/dashboard.css";

async function fetchEnergyMix(): Promise<DailyEnergyMix[]> {
    const data = await energyService.getDailyMix();

    return [...data].sort((a, b) =>
        a.date.localeCompare(b.date)
    );
}

export default function DashboardPage() {
    const { t } = useTranslation();

    const [energyMix, setEnergyMix] = useState<DailyEnergyMix[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        fetchEnergyMix()
            .then((data) => {
                if (active) {
                    setEnergyMix(data);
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

    async function loadEnergyMix() {
        setLoading(true);
        setError("");

        try {
            const data = await fetchEnergyMix();

            setEnergyMix(data);
        } catch (error) {
            setError(getErrorMessage(error));
        } finally {
            setLoading(false);
        }
    }

    const completeDays = energyMix.filter(
        (day) => day.isComplete && day.availableIntervals > 0
    );

    const bestDay = completeDays.length > 0
        ? completeDays.reduce((best, current) =>
            current.cleanEnergyPercentage >
            best.cleanEnergyPercentage
                ? current
                : best
        )
        : null;

    return (
        <section className="dashboard">
            <header className="page-header dashboard-header">
                <div>
                    <span className="eyebrow">
                        {t("dashboard.overview")}
                    </span>

                    <h1>{t("dashboard.title")}</h1>

                    <p>{t("dashboard.description")}</p>
                </div>

                <button
                    className="button button-secondary"
                    onClick={loadEnergyMix}
                    disabled={loading}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "spinning" : ""}
                    />

                    {t("common.refresh")}
                </button>
            </header>

            <div className="dashboard-section-header">
                <div>
                    <h2>{t("dashboard.forecast")}</h2>

                    <p>{t("dashboard.forecastDescription")}</p>
                </div>

                <span className="forecast-label">
                    <Leaf size={16} />
                    {t("dashboard.insights")}
                </span>
            </div>

            {loading && (
                <div className="card loading-message" role="status">
                    <RefreshCw
                        size={24}
                        className="spinning"
                    />

                    <p>{t("dashboard.loading")}</p>
                </div>
            )}

            {!loading && error && (
                <div className="error-message" role="alert">
                    {t(error)}
                </div>
            )}

            {!loading && !error && energyMix.length === 0 && (
                <div className="card empty-message">
                    {t("dashboard.noData")}
                </div>
            )}

            {!loading && !error && energyMix.length > 0 && (
                <div className="energy-grid">
                    {energyMix.map((energy, index) => (
                        <EnergyMixCard
                            key={energy.date}
                            energy={energy}
                            label={
                                DAY_LABELS[index]
                                    ? t(DAY_LABELS[index])
                                    : energy.date
                            }
                            isBest={bestDay?.date === energy.date}
                        />
                    ))}
                </div>
            )}

            <div className="energy-information">
                <Info size={18} />

                <p>{t("dashboard.information")}</p>
            </div>

            <div className="smart-charging-banner">
                <div className="banner-content">
                    <div className="banner-icon">
                        <Zap size={28} />
                    </div>

                    <div>
                        <span className="eyebrow">
                            {t("navigation.smartCharging")}
                        </span>

                        <h2>{t("dashboard.bannerTitle")}</h2>

                        <p>{t("dashboard.bannerDescription")}</p>
                    </div>
                </div>

                <Link
                    to="/smart-charging"
                    className="button button-primary"
                >
                    {t("dashboard.findBestWindow")}
                    <ArrowRight size={18} />
                </Link>
            </div>
        </section>
    );
}