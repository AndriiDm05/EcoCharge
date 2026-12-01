import {
    AxiosError,
    AxiosHeaders
} from "axios";
import type {
    AxiosResponse,
    InternalAxiosRequestConfig
} from "axios";
import { describe, it, expect } from "vitest";
import { getErrorMessage } from "../services/api";

function createHttpError(
    status: number,
    url = "/test"
): AxiosError {
    const config: InternalAxiosRequestConfig = {
        url,
        headers: new AxiosHeaders()
    };

    const response: AxiosResponse = {
        status,
        statusText: "Error",
        data: {},
        headers: {},
        config
    };

    return new AxiosError(
        "Request failed",
        undefined,
        config,
        undefined,
        response
    );
}

describe("getErrorMessage", () => {
    it.each([
        [400, "errors.badRequest"],
        [401, "errors.unauthorized"],
        [403, "errors.forbidden"],
        [404, "errors.notFound"],
        [500, "errors.serverError"],
        [502, "errors.serverError"],
        [503, "errors.serviceUnavailable"],
        [418, "errors.unexpected"]
    ])(
        "returns correct translation key for HTTP %i",
        (status, expected) => {
            const error = createHttpError(status);

            expect(getErrorMessage(error)).toBe(expected);
        }
    );

    it("handles missing charging window", () => {
        const error = createHttpError(
            404,
            "/energy/best-window"
        );

        expect(getErrorMessage(error)).toBe(
            "errors.noChargingWindow"
        );
    });

    it("handles reservation conflict", () => {
        const error = createHttpError(
            409,
            "/reservations"
        );

        expect(getErrorMessage(error)).toBe(
            "errors.reservationConflict"
        );
    });

    it("handles unrelated conflict errors", () => {
        const error = createHttpError(409, "/test");

        expect(getErrorMessage(error)).toBe(
            "errors.unexpected"
        );
    });

    it.each(["ECONNABORTED", "ETIMEDOUT"])(
        "handles timeout with code %s",
        (code) => {
            const error = new AxiosError(
                "Request timed out",
                code
            );

            expect(getErrorMessage(error)).toBe(
                "errors.timeout"
            );
        }
    );

    it("handles network errors", () => {
        const error = new AxiosError(
            "Network Error",
            "ERR_NETWORK"
        );

        expect(getErrorMessage(error)).toBe(
            "errors.network"
        );
    });

    it("handles standard JavaScript errors", () => {
        expect(
            getErrorMessage(new Error("Unexpected error"))
        ).toBe("errors.unexpected");
    });

    it.each([null, undefined, "Unknown error"])(
        "handles unknown error value: %s",
        (error) => {
            expect(getErrorMessage(error)).toBe(
                "errors.unexpected"
            );
        }
    );
});