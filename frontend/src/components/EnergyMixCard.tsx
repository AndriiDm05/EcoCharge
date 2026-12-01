import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
} from "recharts";

import { useTranslation } from "react-i18next";
import { Leaf, AlertCircle } from "lucide-react";

import type { DailyEnergyMix } from "../types/energy";
import { getFuelColor, CLEAN_FUELS } from "../constants/energy";
import { formatDate } from "../utils/date";

interface Props {
    energy: DailyEnergyMix;
    label: string;
    isBest: boolean;
}

export default function EnergyMixCard({
    energy,
    label,
    isBest,
}: Props) {
    const { t, i18n } = useTranslation();

    const hasData = energy.availableIntervals > 0;

    const locale =
        i18n.resolvedLanguage === "pl"
            ? "pl-PL"
            : "en-GB";

    const numberFormatter = new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });

    function formatPercentage(value: number): string {
        return `${numberFormatter.format(value)}%`;
    }

    const chartData = Object.entries(energy.generationMix)
        .filter(([, value]) => value > 0)
        .map(([fuel, value]) => ({
            fuel,
            name: t(`fuels.${fuel.toLowerCase()}`, {
                defaultValue: fuel,
            }),
            value,
            color: getFuelColor(fuel),
        }))
        .sort((a, b) => b.value - a.value);

    return (
        <article className={`card energy-card ${isBest ? "best-day" : ""}`}>
            <div className="energy-card-header">
                <div>
                    <h2>{label}</h2>
                    <p>{formatDate(energy.date)}</p>
                </div>

                {isBest && (
                    <span className="best-day-label">
                        <Leaf size={14} />
                        {t("dashboard.cleanestDay")}
                    </span>
                )}
            </div>

            {hasData ? (
                <>
                    <div className="energy-chart">
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius="70%"
                                    outerRadius="90%"
                                    paddingAngle={2}
                                    stroke="none"
                                >
                                    {chartData.map((item) => (
                                        <Cell
                                            key={item.fuel}
                                            fill={item.color}
                                        />
                                    ))}
                                </Pie>

                                <Tooltip
                                    formatter={(value) =>
                                        formatPercentage(Number(value))
                                    }
                                />
                            </PieChart>
                        </ResponsiveContainer>

                        <div className="chart-center">
                            <strong>
                                {formatPercentage(
                                    energy.cleanEnergyPercentage
                                )}
                            </strong>

                            <span>
                                {t("dashboard.cleanEnergy")}
                            </span>
                        </div>
                    </div>

                    <div className="fuel-list">
                        {chartData.map((item) => (
                            <div className="fuel-row" key={item.fuel}>
                                <div className="fuel-name">
                                    <span
                                        className="fuel-dot"
                                        style={{
                                            backgroundColor: item.color,
                                        }}
                                    />

                                    <span>{item.name}</span>

                                    {CLEAN_FUELS.includes(
                                        item.fuel.toLowerCase()
                                    ) && (
                                        <Leaf
                                            size={12}
                                            className="clean-fuel-icon"
                                        />
                                    )}
                                </div>

                                <strong>
                                    {formatPercentage(item.value)}
                                </strong>
                            </div>
                        ))}
                    </div>
                </>
            ) : (
                <div className="empty-message">
                    {t("dashboard.noForecast")}
                </div>
            )}

            {!energy.isComplete && (
                <div className="forecast-warning">
                    <AlertCircle size={16} />

                    <span>
                        {t("dashboard.partialData", {
                            available: energy.availableIntervals,
                            expected: energy.expectedIntervals,
                        })}
                    </span>
                </div>
            )}
        </article>
    );
}