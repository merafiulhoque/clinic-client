"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { AppointmentOtpResponse, ViewAppointments } from "@/shared/types";
import {
    getAppointmentsSchema,
    GetAppointmentsType,
    verifyAppointmentOtpSchema,
    VerifyAppointmentOtpType,
} from "@/shared/types/schemas";
import { validateSchema } from "@/shared/types/zodHelpers";

export const sendAppointmentOtpAction = async (
    data: GetAppointmentsType
): Promise<AppointmentOtpResponse> => {
    const parsed = validateSchema(data, getAppointmentsSchema);
    if (!parsed.success) {
        throw new Error("Invalid name or phone number");
    }

    return await api<AppointmentOtpResponse>(
        API_ENDPOINTS.GET_APPOINTMENTS_OTP,
        {
            method: "POST",
            body: parsed.data,
        }
    );
};

export const verifyAppointmentOtpAction = async (
    data: VerifyAppointmentOtpType
): Promise<ViewAppointments[]> => {
    const parsed = validateSchema(data, verifyAppointmentOtpSchema);
    if (!parsed.success) {
        throw new Error("Invalid OTP format");
    }

    return await api<ViewAppointments[]>(
        API_ENDPOINTS.VERIFY_APPOINTMENTS_OTP,
        {
            method: "POST",
            body: parsed.data,
        }
    );
};