"use client";

import { useRouter } from "next/navigation";
import { useClinicStore } from "@/shared/state-management/stores/clinic-store";
import { useAuthStore } from "@/shared/state-management/stores/auth-store";
import { useDoctorStore } from "@/shared/state-management/stores/doctor-store";
import { signoutAction } from "@/actions/auth/signout";
import { APP_URLS } from "@/shared/config/constants/urls";
import { useClinicMemberStore } from "../stores/clinic-member-store";

export function useSignOut() {
    const router = useRouter();
    const { clearClinics } = useClinicStore();
    const { clearUser } = useAuthStore();
    const { clearDoctors } = useDoctorStore();
    const { clearAllMembers } = useClinicMemberStore()

    return async () => {
        await signoutAction();
        clearClinics();
        clearUser();
        clearDoctors();
        clearAllMembers();
        router.push(APP_URLS.SIGN_IN);
    };
}