"use client";

import { useRole } from "@/shared/state-management/hooks/useRole";
import { DOCTOR_MODULE_OPTIONS } from "@/shared/config/modules/doctorModuleOptions";
import { DoctorModulePage } from "@/components/modules/DoctorModulePage";

export default function Page() {
    const role = useRole();
    const options = role ? DOCTOR_MODULE_OPTIONS[role] ?? [] : [];

    return <DoctorModulePage options={options} />;
}