import { RequestOptions } from "@/shared/types";

export async function api<T>(
    endpoint: string,
    {
        method = "GET",
        body,
        credentials = "omit",
        headers = {},
    }: RequestOptions = {}
): Promise<T> {
    const baseUrl = process.env.API_BASE_URL;

    if (!baseUrl) {
        throw new Error("API_BASE_URL environment variable is not set");
    }

    const url = `${baseUrl}${endpoint}`;

    const res = await fetch(url, {
        method,
        credentials,
        headers: {
            "Content-Type": "application/json",
            ...headers,
        },
        ...(body !== undefined && method !== "GET"
            ? { body: JSON.stringify(body) }
            : {}),
        cache: "no-store",
    });

    if (res.status === 204) {
        if (!res.ok) {
            throw new Error("Something went wrong. Please try again.");
        }

        return undefined as T;  
    }


    const contentType = res.headers.get("content-type") ?? "";

    // Error responses must follow { error: "message" }.
    if (!res.ok) {
        if(res.status === 404){
            throw new Error("Resource not found")
        }

        if (contentType.includes("application/json")) {
            const errorData = await res.json().catch(() => null);

            throw new Error(
                typeof errorData?.error === "string"
                    ? errorData.error
                    : "Something went wrong. Please try again."
            );
        }

        console.error("Unexpected non-JSON API error response", {
            endpoint,
            status: res.status,
            contentType,
        });

        throw new Error("Server temporarily unavailable. Please try again later.");
    }

    // Successful JSON response.
    if (contentType.includes("application/json")) {
        return (await res.json()) as T;
    }

    // Successful text response.
    const text = await res.text();

    // Detect unexpected Cloudflare challenge HTML.
    const isCloudflareChallenge =
        /^\s*(<!doctype\s+html|<html\b)/i.test(text) &&
        (/Just a moment/i.test(text) ||
            /challenges\.cloudflare\.com|cf-chl-/i.test(text));

    if (isCloudflareChallenge) {
        console.error("Cloudflare challenge returned by API", {
            endpoint,
            status: res.status,
        });

        throw new Error("Server temporarily unavailable. Please try again later.");
    }

    return text as unknown as T;
}