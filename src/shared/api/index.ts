import { redirect } from "next/navigation";
import { RequestOptions } from "@/shared/types";
import { API_ENDPOINTS } from "../config/constants/api_endpoints";
import { APP_URLS } from "../config/constants/urls";
import { clearTokens, getToken, setToken } from "./utility/token";
import { ERROR_CODE_ACCESS_TOKEN_EXPIRED } from "./constants/errorCodes";
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS, REQUEST_TIMEOUT_MS } from "./constants/appConstants";
import { MESSAGES } from "./constants/messages";

export class ApiError extends Error {
    constructor(
        message: string,
        readonly status: number,
        readonly code?: string
    ) {
        super(message);
        this.name = "ApiError";
    }
}

class SessionExpiredError extends Error {}

function getBaseUrl(): string {
    const baseUrl = process.env.API_BASE_URL;
    if (!baseUrl) throw new Error("API_BASE_URL environment variable is not set");
    return baseUrl;
}

export async function api<T>(
    endpoint: string,
    options: RequestOptions = {}
): Promise<T> {
    return send<T>(endpoint, options, false);
}

async function send<T>(
    endpoint: string,
    options: RequestOptions,
    isRetry: boolean
): Promise<T> {
    const { method = "GET", body, credentials = "omit", headers: extraHeaders, skipAuth = false, clinicId } = options;

    let accessToken = await getToken("accessToken");

    // Cookie expired or was cleared, but the session may still be valid.
    // Public calls (skipAuth) never refresh, so sign-in can't trigger a refresh loop.
    if (!accessToken && !isRetry && !skipAuth) {
        const refreshToken = await getToken("refreshToken");
        if (refreshToken) {
            await recoverSession(undefined);
            accessToken = await getToken("accessToken");
        }
    }

    const headers = new Headers(extraHeaders);
    if (!headers.has("Content-Type")) headers.set("Content-Type", "application/json");

    if (accessToken && !skipAuth && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${accessToken}`);
    }

    if (clinicId !== undefined && !headers.has("x-clinic-id")){
        headers.set("x-clinic-id", String(clinicId))
    }

    const res = await request(`${getBaseUrl()}${endpoint}`, {
        method,
        credentials,
        headers,
        cache: "no-store",
        ...(body !== undefined && method !== "GET"
            ? { body: JSON.stringify(body) }
            : {}),
    });

    if (res.status === 204) {
        if (!res.ok) throw new ApiError(MESSAGES.generic, res.status);
        return undefined as T;
    }

    // Read the body once. Every branch below uses this string.
    const raw = await res.text();
    const isJson = (res.headers.get("content-type") ?? "").includes("application/json");
    const data = isJson ? parseJson(raw) : undefined;

    if (!res.ok) {
        const body = asRecord(data);
        const message = typeof body?.error === "string" ? body.error : null;
        const code = typeof body?.code === "string" ? body.code : undefined;

        if (res.status === 401 && code === ERROR_CODE_ACCESS_TOKEN_EXPIRED && !isRetry) {
            await recoverSession(accessToken);
            return send<T>(endpoint, options, true); // retry exactly once
        }

        throw toApiError(res.status, message, code, isJson, raw, endpoint);
    }

    if (isJson) {
        if (data === undefined) throw new ApiError(MESSAGES.unavailable, res.status);
        return data as T;
    }

    if (isCloudflareChallenge(raw)) {
        console.error("Cloudflare challenge returned by API", { endpoint, status: res.status });
        throw new ApiError(MESSAGES.unavailable, res.status);
    }

    return raw as unknown as T;
}

// Wraps fetch so network failures and timeouts become ApiErrors.
async function request(url: string, init: RequestInit): Promise<Response> {
    try {
        return await fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
    } catch (err) {
        const isTimeout = err instanceof Error && err.name === "TimeoutError";
        console.error("API request failed", { url, isTimeout });
        throw new ApiError(isTimeout ? MESSAGES.timeout : MESSAGES.network, 0);
    }
}

function parseJson(raw: string): unknown {
    try {
        return JSON.parse(raw);
    } catch {
        return undefined;
    }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
    return typeof value === "object" && value !== null
        ? (value as Record<string, unknown>)
        : undefined;
}

function toApiError(
    status: number,
    message: string | null,
    code: string | undefined,
    isJson: boolean,
    raw: string,
    endpoint: string
): ApiError {
    if (message) return new ApiError(message, status, code);
    if (status === 404) return new ApiError(MESSAGES.notFound, status, code);
    if (isJson) return new ApiError(MESSAGES.generic, status, code);

    // HTML or plain text here usually means a proxy, CDN, or crash page.
    console.error("Unexpected non-JSON API error response", {
        endpoint,
        status,
        isCloudflare: isCloudflareChallenge(raw),
    });
    return new ApiError(MESSAGES.unavailable, status, code);
}

async function recoverSession(usedAccessToken?: string): Promise<void> {
    // Another request may have already rotated the tokens while this one was in flight.
    const currentAccessToken = await getToken("accessToken");
    if (currentAccessToken && currentAccessToken !== usedAccessToken) return;

    const refreshToken = await getToken("refreshToken");
    if (!refreshToken) return endSession();

    try {
        await refreshSession(refreshToken);
    } catch (err) {
        if (err instanceof SessionExpiredError) return endSession();
        throw err; // network or server errors keep the user signed in
    }
}

async function refreshSession(refreshToken: string): Promise<void> {
    // Raw request, not api(), so the refresh call cannot trigger another refresh.
    const res = await request(`${getBaseUrl()}${API_ENDPOINTS.AUTH.REFRESH}`, {
        method: "GET",
        headers: new Headers({ Authorization: `Bearer ${refreshToken}` }),
        cache: "no-store",
    });

    if (res.status === 401) throw new SessionExpiredError();
    if (!res.ok) throw new ApiError(MESSAGES.generic, res.status);

    const data = asRecord(parseJson(await res.text()));
    const newAccessToken = data?.accessToken;
    const newRefreshToken = data?.refreshToken;

    if (typeof newAccessToken !== "string") {
        throw new ApiError(MESSAGES.unavailable, res.status);
    }

    await setToken("accessToken", newAccessToken, ACCESS_TOKEN_TTL_SECONDS);

    // Rotation: save the new refresh token if the backend sends one.
    if (typeof newRefreshToken === "string") {
        await setToken("refreshToken", newRefreshToken, REFRESH_TOKEN_TTL_SECONDS);
    }
}

async function endSession(): Promise<never> {
    await clearTokens(["accessToken", "refreshToken"]);
    redirect(APP_URLS.SIGN_IN);
}

function isCloudflareChallenge(text: string): boolean {
    return (
        /^\s*(<!doctype\s+html|<html\b)/i.test(text) &&
        (/Just a moment/i.test(text) || /challenges\.cloudflare\.com|cf-chl-/i.test(text))
    );
}