export const FUEL_COLORS: Record<string, string> = {
    biomass: "#84cc16",
    nuclear: "#8b5cf6",
    hydro: "#0ea5e9",
    wind: "#14b8a6",
    solar: "#eab308",
    gas: "#64748b",
    coal: "#334155",
    imports: "#f97316",
    other: "#94a3b8",
};

export const CLEAN_FUELS = [
    "biomass",
    "nuclear",
    "hydro",
    "wind",
    "solar",
];

export const DAY_LABELS = [
    "common.today",
    "common.tomorrow",
    "common.dayAfterTomorrow",
];

export function getFuelColor(fuel: string): string {
    return FUEL_COLORS[fuel.toLowerCase()] || "#94a3b8";
}