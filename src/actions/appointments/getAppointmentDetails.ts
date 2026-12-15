"use server"

import { api } from "@/shared/api"
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints"
import { ViewAppointmentStatusType } from "@/shared/types"

export const getAppointmentStatusAction = async (appointmentId: number) => {
    return api<ViewAppointmentStatusType>(
        API_ENDPOINTS.VIEW_APPOINTMENT_STATUS(appointmentId),
        {
            method: "GET"
        }
    )
}