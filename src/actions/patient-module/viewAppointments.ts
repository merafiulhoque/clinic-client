"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { AppointmentItem, ViewAppointmentParams } from "@/shared/types";

export async function viewAppointmentsAction(
    clinicId: number,
    params: ViewAppointmentParams
): Promise<AppointmentItem[]> {
    const searchParams = new URLSearchParams({
        type: params.type,
        page: String(params.page),
        limit: String(params.limit),
    });

    if (params.type === "range") {
        searchParams.set("from", params.from);
        searchParams.set("to", params.to);
    }

    return await api<AppointmentItem[]>(API_ENDPOINTS.OWNER_VIEW_APPOINTMENTS(clinicId, searchParams.toString()));
}