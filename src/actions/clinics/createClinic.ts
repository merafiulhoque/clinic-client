"use server";

import {ClinicCreateData, clinicCreateSchema} from "@/shared/types/schemas";
import {api} from "@/shared/api";
import {API_ENDPOINTS} from "@/shared/config/constants/api_endpoints";


export async function createClinicAction(data: ClinicCreateData) {
    const parsed = clinicCreateSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, message: "Invalid form data provided" };
    }
    try {
        // The backend returns a plain text string on success
        const response = await api<string>(API_ENDPOINTS.CLINIC.CREATE, {
            method: "POST",
            body: parsed.data,
        });

        return { success: true, message: response };
    } catch (error: unknown) {
        // The api utility parses the { error: "msg" } JSON and throws it
        return { success: false, message: error instanceof Error ? error.message : "Failed to create clinic" };
    }
}