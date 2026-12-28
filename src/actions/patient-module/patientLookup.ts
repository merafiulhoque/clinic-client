"use server";
import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { PatientLookupItem, PatientLookupParams } from "@/shared/types";

export async function patientLookupAction(
    clinicId: number,
    params: PatientLookupParams
): Promise<PatientLookupItem[]> {
    const searchParams = new URLSearchParams();
    if (params.patientName?.trim()) {
        searchParams.set("patientName", params.patientName.trim());
    }
    if (params.patientPhone?.trim()) {
        searchParams.set("patientPhone", params.patientPhone.trim());
    }

    return await api<PatientLookupItem[]>(
        API_ENDPOINTS.OWNER_PATIENT_LOOKUP(clinicId, searchParams.toString()));
}