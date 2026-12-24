import { encodeId } from "@/shared/utils/hashids";

const PATIENTS_CORNER_PATH = "/patients-corner";
const OWNER_DASHBOARD_PATH = "/owner-dashboard";
const OWNER_PATIENT_MODULE_PATH = `${OWNER_DASHBOARD_PATH}/patient-module`;

const bookAppointmentUrl = (doctorClinicId: number) =>
    `${PATIENTS_CORNER_PATH}/book/${encodeId(doctorClinicId)}/schedule`;

export const APP_URLS = {
    // Public pages
    HOME: "/",
    SIGN_UP: "/signup",
    SIGN_IN: "/signin",
    PASSWORD_RESET_LINK: "/password-reset-link",
    PASSWORD_RESET: "/password-reset",
    PUBLIC_DIRECTORY: PATIENTS_CORNER_PATH,
    PATIENTS_CORNER: PATIENTS_CORNER_PATH,
    BOOK_APPOINTMENT: bookAppointmentUrl,

    // Authenticated pages
    CLINIC_MEMBER_DASHBOARD: "/clinic-member",
    CLINIC_SELECTION: "/clinics",
    CLINIC_ONBOARDING: "/clinics/new",
    OWNER_DASHBOARD: OWNER_DASHBOARD_PATH,
    OWNER_PATIENT_MODULE: OWNER_PATIENT_MODULE_PATH,
    OWNER_VIEW_APPOINTMENTS: `${OWNER_PATIENT_MODULE_PATH}/appointments`,
} as const;
