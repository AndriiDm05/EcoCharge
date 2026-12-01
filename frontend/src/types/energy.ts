export interface DailyEnergyMix {
    date: string;
    generationMix: Record<string, number>;
    cleanEnergyPercentage: number;
    availableIntervals: number;
    expectedIntervals: number;
    isComplete: boolean;
}

export interface ChargingWindow {
    from: string;
    to: string;
    hours: number;
    cleanEnergyPercentage: number;
}