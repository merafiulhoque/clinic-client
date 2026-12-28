"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { PublicSchedule } from "@/shared/types";
import { decodeId } from "@/shared/utils/hashids";

export async function getDoctorScheduleAction(publicId: string): Promise<PublicSchedule[]> {
  // 1. Decode "J8xKp2" back to 15
  const doctorClinicId = decodeId(publicId);

  
  if (!doctorClinicId) {
    throw new Error("Invalid clinic link");
  }

  // 2. Send 15 to Express
  return await api<PublicSchedule[]>(API_ENDPOINTS.PUBLIC.GET_SCHEDULE(doctorClinicId));
}