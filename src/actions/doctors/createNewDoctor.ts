"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { CreateDoctorData, createDoctorSchema } from "@/shared/types/schemas";



export async function createDoctorAction(data: CreateDoctorData) {
  const parsed = createDoctorSchema.safeParse(data);
  if (!parsed.success) {
    console.log(parsed.error.flatten().fieldErrors)
    return { success: false, message: "Invalid form data provided" };
  }

  try {
    const response = await api<string>(API_ENDPOINTS.DOCTOR.CREATE, {
      method: "POST",
      body: parsed.data,
    });
    
    // Returns "Doctor Created: ${newDoctorId}"
    return { success: true, message: response };
  } catch (error: unknown) {
    return { success: false, message: error instanceof Error ? error.message : "Failed to add doctor" };
  }
}