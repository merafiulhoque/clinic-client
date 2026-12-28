"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { TodayScheduleItem } from "@/shared/types";

export async function getTodaySchedulesAction(
    clinicId: number
): Promise<TodayScheduleItem[]> {

    return api<TodayScheduleItem[]>(API_ENDPOINTS.OWNER_GET_TODAYS_SCHEDULES(clinicId));
}