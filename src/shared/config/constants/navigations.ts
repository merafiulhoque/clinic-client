import {
    LayoutDashboard,
    Users,
    Stethoscope,
    UserSquare2
} from "lucide-react";
import { APP_URLS } from "./urls";
import { ForwardRefExoticComponent, RefAttributes } from "react";
import { LucideProps } from "lucide-react";
import { Role } from "@/shared/types";

export type IconType = ForwardRefExoticComponent<Omit<LucideProps, "ref"> & RefAttributes<SVGSVGElement>>;


export interface SidebarItem {
    title: string;
    href: string;
    icon: IconType;
}

export const SIDEBAR_CONFIG: Record<Role, SidebarItem[]> = {
    OWNER: [
        { title: "Dashboard", href: APP_URLS.DASHBOARD, icon: LayoutDashboard },
        { title: "Doctor Module", href: APP_URLS.DASHBOARD_DOCTORS, icon: Stethoscope },
        { title: "Staff Module", href: APP_URLS.DASHBOARD_MEMBERS, icon: UserSquare2 },
        { title: "Patient Module", href: APP_URLS.DASHBOARD_PATIENT_MODULE, icon: Users },
    ],

    MANAGER: [
        { title: "Dashboard", href: APP_URLS.DASHBOARD, icon: LayoutDashboard },
        { title: "Doctor Module", href: APP_URLS.DASHBOARD_DOCTORS, icon: Stethoscope },
        { title: "Patient Module", href: APP_URLS.DASHBOARD_PATIENT_MODULE, icon: Users },
    ],
};