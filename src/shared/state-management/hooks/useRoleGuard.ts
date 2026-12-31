// src/shared/hooks/useRoleGuard.ts
"use client";

import { usePathname } from "next/navigation";
import { useRole } from "./useRole";
import { ROUTE_PERMISSIONS } from "@/shared/config/permissions/routePermissions";
import { Role } from "@/shared/types";

export function useRoleGuard(): { authorized: boolean; role: Role | null } {
    const pathname = usePathname();
    const role = useRole();

    if(pathname.startsWith("/clinics")) return {authorized: true, role}
    if (!role) return { authorized: false, role: null };

    const allowed = ROUTE_PERMISSIONS[pathname];
    if (!allowed) return { authorized: true, role };

    return { authorized: allowed.includes(role), role };
}