"use client";

import { StaffModulePage } from "@/components/modules/StaffModulePage";
import { CLINIC_MEMBER_MODULE_OPTIONS } from "@/shared/config/modules/clinicMemberModuleOptions";
import { useRole } from "@/shared/state-management/hooks/useRole";


export default function Page() {
    const role = useRole();
    const options = role ? CLINIC_MEMBER_MODULE_OPTIONS[role] ?? [] : [];

    return <StaffModulePage options={options} />;
}