import axios from "axios";
import { getUserId } from "../utils/userId";

export const api = axios.create({
    baseURL:
        import.meta.env.VITE_API_URL ||
        "http://localhost:5133/api",
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    config.headers.set("X-User-Id", getUserId());

    return config;
});

export function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        if (
            error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT"
        ) {
            return "errors.timeout";
        }

        if (!error.response) {
            return "errors.network";
        }

        const status = error.response.status;
        const url = error.config?.url ?? "";

        switch (status) {
            case 400:
                return "errors.badRequest";

            case 401:
                return "errors.unauthorized";

            case 403:
                return "errors.forbidden";

            case 404:
                return url.includes("/energy/best-window")
                    ? "errors.noChargingWindow"
                    : "errors.notFound";

            case 409:
                return url.includes("/reservations")
                    ? "errors.reservationConflict"
                    : "errors.unexpected";

            case 503:
                return "errors.serviceUnavailable";

            default:
                return status >= 500
                    ? "errors.serverError"
                    : "errors.unexpected";
        }
    }

    return "errors.unexpected";
}