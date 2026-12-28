"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { WalkinBookingResult } from "@/shared/types";
import { BookingFormData } from "@/shared/types/schemas";


export async function createWalkinBookingAction(
    data: BookingFormData
): Promise<WalkinBookingResult> {

    return await api<WalkinBookingResult>(API_ENDPOINTS.OWNER_WALKING_PATIENT_REGISTRATION, {
        method: "POST",
        body: data,
    });
}