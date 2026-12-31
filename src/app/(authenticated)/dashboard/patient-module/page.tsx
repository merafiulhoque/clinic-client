"use client";

import { PatientModulePage } from "@/components/modules/PatientModulePage";
import { PATIENT_MODULE_OPTIONS } from "@/shared/config/modules/patientModuleOptions";
import { useRole } from "@/shared/state-management/hooks/useRole";


export default function Page() {
    const role = useRole();
    const options = role ? PATIENT_MODULE_OPTIONS[role] ?? [] : [];

    return <PatientModulePage options={options} />;
}