export interface Charger {
    id: number;
    name: string;
    location: string;
    powerKw: number;
}

export interface Reservation {
    id: number;
    chargerId: number;
    chargerName: string;
    location: string;
    startTime: string;
    endTime: string;
    createdAt: string;
    isCancelled: boolean;
}

export interface CreateReservation {
    chargerId: number;
    startTime: string;
    hours: number;
}

export interface CalendarReservation {
    id: number;
    chargerId: number;
    chargerName: string;
    startTime: string;
    endTime: string;
}