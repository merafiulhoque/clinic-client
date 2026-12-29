"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { GetCollectableAmountResponse } from "@/shared/types";
import { collectAmountSchema } from "@/shared/types/schemas";
import { validateSchema } from "@/shared/types/zodHelpers";

export async function getCollectableAmountAction(
    appointmentId: number
): Promise<GetCollectableAmountResponse> {
    const res =  await api<GetCollectableAmountResponse>(
        API_ENDPOINTS.GET_COLLECTABLE_AMOUNT(appointmentId),
        { method: "GET" }
    );
    console.log(res)
    return res
}

export async function collectAmountAction(
    data: unknown
): Promise<string> {
    const parsed = validateSchema(data, collectAmountSchema);
    if (!parsed.success) {
        throw new Error("Invalid input provided");
    }

    const res = await api<string>(
        API_ENDPOINTS.COLLECT_AMOUNT(parsed.data.appointmentId),
        {
            method: "POST",
            body: parsed.data,
        }
    );
    return res
}