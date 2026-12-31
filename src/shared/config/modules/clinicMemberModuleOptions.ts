import { ArrowLeftRight, UserCog, UserPlus, Users } from "lucide-react";
import { APP_URLS } from "../constants/urls";
import { Role } from "@/shared/types";

const ALL_MEMBER_OPTIONS = [
    { title: "Create Clinic Member", description: "Add a new staff member to the system.", href: APP_URLS.DASHBOARD_MEMBER_CREATE, icon: UserPlus },
    { title: "View Clinic Members", description: "See all staff members across your clinics.", href: APP_URLS.DASHBOARD_MEMBER_VIEW, icon: Users },
    { title: "Assign to Another Clinic", description: "Assign an existing clinic member to a different clinic.", href: APP_URLS.DASHBOARD_MEMBER_ASSIGN, icon: ArrowLeftRight },
    { title: "Modify Clinic Member Details", description: "Update roles or details of existing staff.", href: APP_URLS.DASHBOARD_MEMBER_MODIFY, icon: UserCog },
];

export const CLINIC_MEMBER_MODULE_OPTIONS: Record<Role, typeof ALL_MEMBER_OPTIONS> = {
    OWNER: ALL_MEMBER_OPTIONS,
    MANAGER: [],   // ← no access → empty → EmptyState on page
};

// Rest unchanged — CARD_ICONS, CARD_ACCENTS stay as-is
export const CARD_ICONS = [UserPlus, Users, ArrowLeftRight, UserCog];