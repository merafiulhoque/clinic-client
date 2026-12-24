import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.example.test/doctors",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ name: "Dr. Lee" }),
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer token",
        },
        cache: "no-store",
      })
    );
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
