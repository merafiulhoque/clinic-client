"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { DoctorScheduleItem, PatientQueueItem } from "@/shared/types";
import { cookies } from "next/headers";

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const getOwnerSchedulesAction = async (
    clinicId: number,
    date: string
): Promise<DoctorScheduleItem[]> => {

    const cookieStore = await cookies()
    const token = cookieStore.get("accessToken")?.value

    if (!token) throw new Error("Unauthorized")

    if (!Number.isInteger(clinicId) || clinicId <= 0) {
        throw new Error("Valid clinic ID is required");
    }

    if (!DATE_REGEX.test(date)) {
        throw new Error("Valid date (YYYY-MM-DD) is required");
    }

    return await api<DoctorScheduleItem[]>(
        API_ENDPOINTS.OWNER_GET_SCHEDULES(clinicId, date),
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};

export const getPatientQueueAction = async (
    doctorScheduleId: number,
    date: string
): Promise<PatientQueueItem[]> => {
    const cookieStore = await cookies()
    const token = cookieStore.get("accessToken")?.value
    if (!token) throw new Error("Unauthorized")

    if (!Number.isInteger(doctorScheduleId) || doctorScheduleId <= 0) {
        throw new Error("Valid schedule ID is required");
    }

    if (!DATE_REGEX.test(date)) {
        throw new Error("Valid date (YYYY-MM-DD) is required");
    }

    return await api<PatientQueueItem[]>(
        API_ENDPOINTS.GET_PATIENT_QUEUE(doctorScheduleId, date),
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );
};