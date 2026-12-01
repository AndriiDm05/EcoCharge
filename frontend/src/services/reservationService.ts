import { api } from "./api";

import type {
    Charger,
    Reservation,
    CreateReservation,
    CalendarReservation,
} from "../types/reservation";

export const reservationService = {
    async getChargers(): Promise<Charger[]> {
        const response = await api.get<Charger[]>(
            "/chargers"
        );

        return response.data;
    },

    async getReservations(): Promise<Reservation[]> {
        const response = await api.get<Reservation[]>(
            "/reservations"
        );

        return response.data;
    },

    async getCalendar(
        chargerId?: number
    ): Promise<CalendarReservation[]> {
        const response = await api.get<CalendarReservation[]>(
            "/reservations/calendar",
            {
                params: { chargerId },
            }
        );

        return response.data;
    },

    async createReservation(
        data: CreateReservation
    ): Promise<Reservation> {
        const response = await api.post<Reservation>(
            "/reservations",
            data
        );

        return response.data;
    },

    async cancelReservation(id: number): Promise<void> {
        await api.delete(`/reservations/${id}`);
    },
};