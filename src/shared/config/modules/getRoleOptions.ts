// src/shared/config/modules/getRoleOptions.ts
import type { Role } from "@/shared/config/constants/navigations";
import { DOCTOR_MODULE_OPTIONS } from "./doctorModuleOptions";
import { PATIENT_MODULE_OPTIONS } from "./patientModuleOptions";
import { CLINIC_MEMBER_MODULE_OPTIONS } from "./clinicMemberModuleOptions";


export function getDoctorOptions(role: Role | null) {
    return role ? DOCTOR_MODULE_OPTIONS[role] ?? [] : [];
}

export function getMemberOptions(role: Role | null) {
    return role ? CLINIC_MEMBER_MODULE_OPTIONS[role] ?? [] : [];
}

export function getPatientOptions(role: Role | null) {
    return role ? PATIENT_MODULE_OPTIONS[role] ?? [] : [];
}