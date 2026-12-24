import { describe, expect, it } from "vitest";
import { APP_URLS } from "./urls";

describe("APP_URLS", () => {
    it("points the public doctor directory at its existing route", () => {
        expect(APP_URLS.PUBLIC_DIRECTORY).toBe("/patients-corner");
    });

    it("builds an appointment schedule URL for a doctor-clinic ID", () => {
        expect(APP_URLS.BOOK_APPOINTMENT(123)).toMatch(
            /^\/patients-corner\/book\/.+\/schedule$/
        );
    });

    it("uses an absolute path for the owner appointments page", () => {
        expect(APP_URLS.OWNER_VIEW_APPOINTMENTS).toBe(
            "/owner-dashboard/patient-module/appointments"
        );
    });
});
