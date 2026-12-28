"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { CreateScheduleData, createScheduleSchema } from "@/shared/types/schemas";


export type DoctorOfClinic = {
  doctorClinicId: number;
  doctorName: string;
};

export type ClinicWithDoctors = {
  clinicId: number;
  doctorsOfThisClinic: DoctorOfClinic[];
};

export async function getAllAssignedDoctorsAction(): Promise<ClinicWithDoctors[]> {
  // Adjust this endpoint URL to match your newly created backend route
  return await api<ClinicWithDoctors[]>(API_ENDPOINTS.DOCTOR_CLINIC.CLINICS_AND_DOCTORS);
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
    return { success: false, message: error instanceof Error ? error.message : "Failed to create schedule" };
  }
}