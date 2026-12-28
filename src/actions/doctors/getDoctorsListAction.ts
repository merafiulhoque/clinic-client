"use server"
// src/actions/doctor-actions.ts

import { api } from "@/shared/api"
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { DoctorListItem } from "@/shared/types";

export async function getDoctorsListAction(): Promise<DoctorListItem[]> {

  try {
    const data = await api<DoctorListItem[]>(API_ENDPOINTS.DOCTOR.GET_LIST);
    
    return data;
  } catch (error: unknown) {
    throw new Error(error instanceof Error ? error.message : "Failed to fetch doctors list");
  }
}