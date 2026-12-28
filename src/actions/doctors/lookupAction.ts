"use server";

import { api } from "@/shared/api";
import { 
  assignDoctorToClinicSchema, 
  AssignDoctorToClinicData 
} from "@/shared/types/schemas";
import { DoctorLookupResult } from "@/shared/types";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";

export async function lookupDoctorsAction(page = 1, limit = 20): Promise<DoctorLookupResult[]> {
  
  return await api<DoctorLookupResult[]>(API_ENDPOINTS.DOCTOR.ALL(page, limit));
}

export async function assignDoctorAction(data: AssignDoctorToClinicData): Promise<string> {

  const parsed = assignDoctorToClinicSchema.safeParse(data);
  if (!parsed.success) throw new Error("Invalid assignment data");

  // The backend returns a plain string on success
  return await api<string>(API_ENDPOINTS.DOCTOR_CLINIC.ASSIGN, {
    method: "POST",
    body: parsed.data,
  });
}