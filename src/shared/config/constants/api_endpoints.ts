export const API_ENDPOINTS = {
    // Authentication
    AUTH: {
        SIGN_UP: "/api/v1/auth/signup",
        SIGN_IN: "/api/v1/auth/signin",
        SIGN_OUT: "/api/v1/auth/signout",
        REFRESH: "/api/v1/auth/refresh",
        ME: "/api/v1/auth/me",
        GET_PASSWORD_LINK: "/api/v1/auth/password-reset-link",
        PASSWORD_RESET: "/api/v1/auth/password-reset",
    },

    // Clinics
    CLINIC: {
        CREATE: "/api/v1/clinic/create",
        GET_INFO: "/api/v1/clinic/get-info",
        GET_STAT: (clinicId: number | string) =>
            `/api/v1/clinic/${clinicId}/get-stat`,
    },

    // Clinic members
    CLINIC_MEMBER: {
        CREATE: "/api/v1/member/create",
        MEMBERS: (clinicId: number) =>
            `/api/v1/member/${clinicId}/members`,
    },

    // Doctors
    DOCTOR: {
        CREATE: "/api/v1/doctor/create",
        GET_LIST: "/api/v1/doctor/get-list",
        ALL: (page: number, limit: number) =>
            `/api/v1/doctor/all-doctors-lookup?page=${page}&limit=${limit}`,
    },

    // Doctor and clinic assignments
    DOCTOR_CLINIC: {
        ASSIGN: "/api/v1/doctor-clinic/assign",
        CLINICS_AND_DOCTORS: "/api/v1/doctor-clinic/all",
        CLINIC_ASSIGNED_DOCTORS: (clinicId: number) =>
            `/api/v1/doctor-clinic/${clinicId}/doctors`,
    },

    // Schedules
    SCHEDULE: {
        CREATE: "/api/v1/schedule/create",
    },

    // Public doctor search and booking
    PUBLIC: {
        VIEW_DOCTORS: (queryParams: URLSearchParams) =>
            `/api/v1/public-corner/view-doctors?${queryParams.toString()}`,
        BOOK_SLOT: "/api/v1/public-corner/book-slot",
        GET_SCHEDULE: (doctorClinicId: number | string) =>
            `/api/v1/public-corner/${doctorClinicId}/schedule`,
        GET_SLOTS: (doctorClinicId: number | string, date: string) =>
            `/api/v1/public-corner/${doctorClinicId}/slots?date=${date}`,
    },

    // Owner patient management
    OWNER_VIEW_APPOINTMENTS: (clinicId: string | number, query: string) =>
        `/api/v1/patient-module/${clinicId}/appointments?${query}`,
    OWNER_WALKING_PATIENT_REGISTRATION:
        "/api/v1/patient-module/walkin-patient-registration",
    OWNER_GET_TODAYS_SCHEDULES: (clinicId: number | string) =>
        `/api/v1/patient-module/${clinicId}/schedules`,
    OWNER_PATIENT_LOOKUP: (clinicId: number | string, query: string) =>
        `/api/v1/patient-module/${clinicId}/patient-lookup${query ? `?${query}` : ""}`,
    OWNER_GET_SCHEDULES: (clinicId: number, date: string) =>
        `/api/v1/patient-module/${clinicId}/schedules?date=${encodeURIComponent(date)}`,
    GET_PATIENT_QUEUE: (doctorScheduleId: number, date: string) =>
        `/api/v1/patient-module/${doctorScheduleId}/patient-queue?date=${encodeURIComponent(date)}`,
    GET_COLLECTABLE_AMOUNT: (appointmentId: number) => `/api/v1/patient-module/${appointmentId}/collectable-amount`,
    COLLECT_AMOUNT: (appointmentId: number) => `/api/v1/patient-module/${appointmentId}/collect-amount`,

    // Payments
    CREATE_BOOKING_PAYMENT_ORDER: "/api/v1/payments/create-order",
    VERIFY_BOOKING_PAYMENT_SIGNATURE: "/api/v1/payments/verify-payment",

    // Appointment status and OTP verification
    GET_APPOINTMENTS_OTP: "/api/v1/appointments/get-otp",
    VERIFY_APPOINTMENTS_OTP: "/api/v1/appointments/verify-otp",
    VIEW_APPOINTMENT_STATUS: (appointmentId: string | number) =>
        `/api/v1/appointments/${appointmentId}/status`,
} as const;