"use server"

// Replace UserClinics with UserClinicInfo in the import and return type
import {UserClinicInfo} from "@/shared/state-management/stores/clinic-store";
import {api} from "@/shared/api";
import {API_ENDPOINTS} from "@/shared/config/constants/api_endpoints";

export async function getUserClinicsAction(): Promise<UserClinicInfo[]> {
    try {
        return await api<UserClinicInfo[]>(API_ENDPOINTS.CLINIC.GET_INFO);
    } catch (error: unknown) {
        throw new Error(error instanceof Error ? error.message : "Failed to fetch clinic info");
    }
}