"use server";

import { api } from "@/shared/api";
import { API_ENDPOINTS } from "@/shared/config/constants/api_endpoints";
import { Role } from "@/shared/types";

export type ClinicMemberSummary = {
  id: number;
  name: string;
  role: Role
};

export async function getClinicMembersAction(clinicId: number): Promise<ClinicMemberSummary[]> {
  // Uses your exact endpoint structure
  return api<ClinicMemberSummary[]>(API_ENDPOINTS.CLINIC_MEMBER.MEMBERS(clinicId));
}