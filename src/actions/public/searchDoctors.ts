"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { PublicDoctor } from "@/shared/types";
import {  PublicDoctorSearchData, publicDoctorSearchSchema } from "@/shared/types/schemas";


export async function searchDoctorsAction(params: PublicDoctorSearchData): Promise<PublicDoctor[]> {
  const parsed = publicDoctorSearchSchema.safeParse(params);
  if (!parsed.success) {
    throw new Error("Invalid search parameters");
  }

  // Construct query string dynamically
  const queryParams = new URLSearchParams();
  Object.entries(parsed.data).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      queryParams.append(key, String(value));
    }
  });

  return api<PublicDoctor[]>(API_ENDPOINTS.PUBLIC.VIEW_DOCTORS(queryParams));
}