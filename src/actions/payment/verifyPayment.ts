"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { verifyPaymentSchema } from "@/shared/types/schemas";
import { validateSchema } from "@/shared/types/zodHelpers";

export const verifyPaymentAction = async (
    data: unknown
): Promise<string> => {
    const parsed = validateSchema(data, verifyPaymentSchema);
    if (!parsed.success) {
        throw new Error("Invalid payment verification payload");
    }

    return await api<string>(
        API_ENDPOINTS.VERIFY_BOOKING_PAYMENT_SIGNATURE,
        {
            method: "POST",
            body: parsed.data,
        }
    );
};