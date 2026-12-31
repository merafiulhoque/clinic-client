"use server";

import { cookies } from "next/headers";
import { getUserClinicsAction } from "@/actions/clinics/getUserClinicAction";

export async function setActiveClinicAction(clinicId: number) {
    const clinics = await getUserClinicsAction();
    const allowed = clinics.some((c) => c.clinicId === clinicId);

    if (!allowed) {
        return { success: false, message: "You do not have access to this clinic" };
    }

    (await cookies()).set("active_clinic", String(clinicId), {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
    });

    return { success: true, message: "Clinic selected" };
}


export async function getClinicId(){
    const cookieStore = await cookies()
    const raw = cookieStore.get("active_clinic")?.value

    if (!raw) return null
    const clinicId = Number(raw)
    if (
        !clinicId ||
        !Number.isInteger(clinicId) ||
        clinicId <= 0
    ){
        return null
    }
    return clinicId
}