"use server"

import {API_ENDPOINTS} from "@/shared/config/constants/api_endpoints";
import {api} from "@/shared/api";
import {UserSigninData, userSigninSchema} from "@/shared/types/schemas";
import { setToken } from "@/shared/api/utility/token";
import { ACCESS_TOKEN_TTL_SECONDS, REFRESH_TOKEN_TTL_SECONDS } from "@/shared/api/constants/appConstants";

export async function signingAction(data: UserSigninData) {
    const parsed = userSigninSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, message: "Invalid form data provided" };
    }

    try {
        // Backend returns JSON with accessToken and refreshToken[cite: 2]
        const response = await api<{ accessToken: string; refreshToken: string }>(
            API_ENDPOINTS.AUTH.SIGN_IN,
            {
                method: "POST",
                body: parsed.data,
                skipAuth: true
            }
        );

        await setToken(
            "accessToken",
            response.accessToken,
            ACCESS_TOKEN_TTL_SECONDS
        )

        await setToken(
            "refreshToken",
            response.refreshToken,
            REFRESH_TOKEN_TTL_SECONDS
        )

        return { success: true, message: "Signed in successfully" };
        
    } catch (error) {
        return { success: false, message: error instanceof Error ? error.message : "Failed to sign in" };
    }
}