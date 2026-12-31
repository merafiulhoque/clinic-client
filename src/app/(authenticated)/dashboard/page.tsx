"use client";

import { DashboardPage } from "@/components/dashboard/Dashboard";
import { DASHBOARD_MODULES } from "@/shared/config/modules/dashboardModules";
import { useRole } from "@/shared/state-management/hooks/useRole";


export default function Page() {
    const role = useRole();
    const roleLabel = role ? role.charAt(0) + role.slice(1).toLowerCase() : "Clinic";
    const modules = role ? DASHBOARD_MODULES[role] ?? [] : [];

    return <DashboardPage modules={modules} roleLabel={roleLabel} />;
}