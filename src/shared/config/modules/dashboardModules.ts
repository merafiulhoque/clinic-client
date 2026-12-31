import { LucideIcon, Stethoscope, Users, UserSquare2 } from "lucide-react";
import { APP_URLS } from "../constants/urls";
import { Role } from "@/shared/types";

export interface ModuleCard {
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
}

export const DASHBOARD_MODULES: Record<Role, ModuleCard[]> = {
    OWNER: [
        {
            title: "Doctor Module",
            description: "Manage doctor profiles, assignments, and schedules.",
            href: APP_URLS.DASHBOARD_DOCTORS,
            icon: Stethoscope,
        },
        {
            title: "Clinic Member Module",
            description: "Manage receptionists, roles, and system access.",
            href: APP_URLS.DASHBOARD_MEMBERS,
            icon: UserSquare2,
        },
        {
            title: "Patient Module",
            description: "View patient records, history, and clinic analytics.",
            href: APP_URLS.DASHBOARD_PATIENT_MODULE,
            icon: Users,
        },
    ],

    MANAGER: [
        {
            title: "Doctor Module",
            description: "Manage doctor profiles, assignments, and schedules.",
            href: APP_URLS.DASHBOARD_DOCTORS,
            icon: Stethoscope,
        },
        {
            title: "Patient Module",
            description: "View patient records, history, and clinic analytics.",
            href: APP_URLS.DASHBOARD_PATIENT_MODULE,
            icon: Users,
        },
    ],
};

