"use server";

import { api } from "@/shared/api";
import { AppointmentInfo, PublicSlot } from "@/shared/types";
import { BookingFormData, bookingFormSchema } from "@/shared/types/schemas";
import { decodeId } from "@/shared/utils/hashids";

// 1. Fetch available slots
export async function getSlotsAction(publicId: string, date: string): Promise<PublicSlot[]> {

  const doctorClinicId = decodeId(publicId);
  
  if (!doctorClinicId) {
    throw new Error("Invalid clinic link");
  }

  return api<PublicSlot[]>(`/api/v1/public-corner/${doctorClinicId}/slots?date=${date}`, {
    method: "GET",
  });
}

// 2. Book the appointment
export async function bookSlotAction(data: BookingFormData): Promise<AppointmentInfo> {
  // Validate the payload exactly as you specified
  
  const parsed = bookingFormSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Invalid booking data");
  }

  // Your backend schema uses z.iso.date().transform() on the server, 
  // so we just pass the YYYY-MM-DD string exactly as it is.
  const backendResponse = await api<AppointmentInfo>(`/api/v1/public-corner/book-slot`, {
    method: "POST",
    body: parsed.data,
  });
  console.log(backendResponse)
  return backendResponse
}