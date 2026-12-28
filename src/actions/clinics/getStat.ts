"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { ClinicStats } from "@/shared/types";


export async function getClinicStatsAction(clinicId: number): Promise<ClinicStats> {
  return api<ClinicStats>(API_ENDPOINTS.CLINIC.GET_STAT(clinicId));
}