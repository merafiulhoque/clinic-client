import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiMock } = vi.hoisted(() => ({
  apiMock: vi.fn(),
}));

vi.mock("@/shared/api", () => ({ api: apiMock }));

import { searchDoctorsAction } from "./searchDoctors";

describe("searchDoctorsAction", () => {
  beforeEach(() => {
    apiMock.mockReset();
  });

  it("validates and serializes search criteria before calling the API", async () => {
    apiMock.mockResolvedValue([]);

    await searchDoctorsAction({
      clinicName: " North Clinic ",
      doctorName: "DR. Lee",
      page: 1,
      limit: 20,
    });

    expect(apiMock).toHaveBeenCalledWith(
      "/api/v1/public-corner/view-doctors?clinicName=north+clinic&doctorName=dr.+lee&page=1&limit=20",
      { method: "GET" }
    );
  });

  it("rejects invalid search criteria without calling the API", async () => {
    await expect(
      searchDoctorsAction({ page: 0, limit: 20 })
    ).rejects.toThrow("Invalid search parameters");

    expect(apiMock).not.toHaveBeenCalled();
  });
});
