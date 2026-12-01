import { api } from "./api";

import type {
    DailyEnergyMix,
    ChargingWindow,
} from "../types/energy";

export const energyService = {
    async getDailyMix(): Promise<DailyEnergyMix[]> {
        const response = await api.get<DailyEnergyMix[]>(
            "/energy/mix"
        );

        return response.data;
    },

    async getBestWindow(
        hours: number
    ): Promise<ChargingWindow> {
        const response = await api.get<ChargingWindow>(
            "/energy/best-window",
            {
                params: { hours },
            }
        );

        return response.data;
    },
};