// src/shared/hooks/useRole.ts
"use client";

import { useClinicStore } from "@/shared/state-management/stores/clinic-store";
import { Role } from "@/shared/types";


export function useRole(): Role | null {
    const { activeClinic } = useClinicStore();
    const role = activeClinic?.role ?? null
    return role as Role | null
}