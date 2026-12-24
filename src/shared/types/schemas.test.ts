import { describe, expect, it } from "vitest";
import { publicDoctorSearchSchema } from "./schemas";

describe("publicDoctorSearchSchema", () => {
  it("normalizes search fields and supplies pagination defaults", () => {
    const result = publicDoctorSearchSchema.parse({
      clinicName: "  NORTH CLINIC ",
      doctorName: " Dr. Lee ",
    });

    expect(result).toEqual({
      clinicName: "north clinic",
      doctorName: "dr. lee",
      page: 1,
      limit: 20,
    });
  });

  it("rejects pagination values outside the supported range", () => {
    expect(() =>
      publicDoctorSearchSchema.parse({ page: 0, limit: 101 })
    ).toThrow();
  });
});
