import { CalendarDays, Search, UserPlus, Users } from "lucide-react";
import { APP_URLS } from "../constants/urls";
import { Role } from "../constants/navigations";

const ALL_PATIENT_OPTIONS = [
    { title: "View Queue", description: "View Queues for Sitting Doctors", href: APP_URLS.DASHBOARD_PATIENT_QUEUE, icon: Users },
    { title: "View Appointments", description: "Manage today's queue and upcoming patient appointments", href: APP_URLS.DASHBOARD_PATIENT_APPOINTMENTS, icon: CalendarDays },
    { title: "Walk-In Appointment", description: "Register a walk-in patient and book an immediate slot", href: APP_URLS.DASHBOARD_PATIENT_WALK_IN, icon: UserPlus },
    { title: "Patient Directory", description: "Search patient records and past visit history", href: APP_URLS.DASHBOARD_PATIENT_LOOKUP, icon: Search },
];

export const PATIENT_MODULE_OPTIONS: Record<Role, typeof ALL_PATIENT_OPTIONS> = {
    OWNER: ALL_PATIENT_OPTIONS,
    MANAGER: ALL_PATIENT_OPTIONS,
};