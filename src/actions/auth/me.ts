"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";

export type AuthUser = {
  id: string | number;
  email: string;
};

export async function getMeAction(): Promise<AuthUser | null> {
  
  try {
    const user = await api<AuthUser>(API_ENDPOINTS.AUTH.ME, {
      method: "GET",
    });
    return user;
  } catch {
    return null;
  }
}