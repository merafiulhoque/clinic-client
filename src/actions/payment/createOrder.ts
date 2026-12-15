"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { RazorpayOrder } from "@/shared/types";
import { createPaymentOrderSchema } from "@/shared/types/schemas";
import { validateSchema } from "@/shared/types/zodHelpers";

export const createOrderAction = async (
    data: unknown
): Promise<RazorpayOrder> => {
    const parsed = validateSchema(data, createPaymentOrderSchema);
    console.log(parsed.error?.flatten().fieldErrors)
    if (!parsed.success) {
        throw new Error("Invalid input provided");
    }

    return await api<RazorpayOrder>(
        API_ENDPOINTS.CREATE_BOOKING_PAYMENT_ORDER,
        {
            method: "POST",
            body: parsed.data,
        }
    );
};