"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { CreateScheduleData, createScheduleSchema } from "@/shared/types/schemas";

export type ClinicAssignedDoctor = {
  doctorClinicId: number;
  doctorName: string;
};

export async function getAssignedDoctorsByClinicAction(clinicId: number): Promise<ClinicAssignedDoctor[]> {

  return api<ClinicAssignedDoctor[]>(API_ENDPOINTS.DOCTOR_CLINIC.CLINIC_ASSIGNED_DOCTORS(clinicId));
}

export async function createScheduleAction(data: CreateScheduleData) {
  const parsed = createScheduleSchema.safeParse(data);
  if (!parsed.success) return { success: false, message: "Invalid schedule data" };

  try {
    const response = await api<string>(API_ENDPOINTS.SCHEDULE.CREATE, {
      method: "POST",
      body: parsed.data,
    });
    return { success: true, message: response };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message :  "Failed to create schedule" };
  }
}