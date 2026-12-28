import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./utility/token", () => ({
  getToken: vi.fn().mockResolvedValue(undefined),
  setToken: vi.fn().mockResolvedValue(undefined),
  clearTokens: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(),
}));

import { api } from "./index";

describe("api", () => {
  beforeEach(() => {
    vi.stubEnv("API_BASE_URL", "https://api.example.test");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("sends JSON requests and parses JSON responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ id: 12 }), {
        status: 200,
        headers: { "content-type": "application/json" },
      })
    );
    vi.stubGlobal("fetch", fetchMock);

    const result = await api<{ id: number }>("/doctors", {
      method: "POST",
      body: { name: "Dr. Lee" },
      headers: { Authorization: "Bearer token" },
    });

    expect(result).toEqual({ id: 12 });

    const [url, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init.headers);

    expect(url).toBe("https://api.example.test/doctors");
    expect(init.method).toBe("POST");
    expect(init.body).toBe(JSON.stringify({ name: "Dr. Lee" }));
    expect(init.cache).toBe("no-store");
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(headers.get("Authorization")).toBe("Bearer token");
  });

  it("uses the API error message for failed JSON responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ error: "Doctor not found" }), {
          status: 400,
          headers: { "content-type": "application/json" },
        })
      )
    );

    await expect(api("/doctors/123")).rejects.toThrow("Doctor not found");
  });

  it("returns undefined for a successful 204 response", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));

    await expect(api<void>("/signout", { method: "POST" })).resolves.toBeUndefined();
  });

  it("fails clearly when the API base URL is missing", async () => {
    vi.stubEnv("API_BASE_URL", "");

    await expect(api("/doctors")).rejects.toThrow(
      "API_BASE_URL environment variable is not set"
    );
  });
});