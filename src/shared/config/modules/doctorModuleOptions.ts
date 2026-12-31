import {
    UserPlus,
    Users,
    UserCheck,
    CalendarPlus,
    CalendarClock,
    RefreshCcw,
    LogOut,
    SearchIcon,
} from "lucide-react";
import { APP_URLS } from "../constants/urls";
import { Role } from "../constants/navigations";

const ALL_DOCTOR_OPTIONS = [
    { title: "Add Doctor", description: "Register a new doctor profile in the system.", href: APP_URLS.DASHBOARD_DOCTOR_CREATE, icon: UserPlus },
    { title: "View Doctors List", description: "Browse and manage all registered doctors.", href: APP_URLS.DASHBOARD_DOCTOR_LIST, icon: Users },
    { title: "Assign Doctor", description: "Assign a doctor to specific clinic departments or roles.", href: APP_URLS.DASHBOARD_DOCTOR_ASSIGN, icon: UserCheck },
    { title: "Create Schedule", description: "Set up weekly availability and visiting hours.", href: APP_URLS.DASHBOARD_DOCTOR_SCHEDULE_CREATE, icon: CalendarPlus },
    { title: "Modify Schedule", description: "Update or override an existing doctor's schedule.", href: APP_URLS.DASHBOARD_DOCTOR_SCHEDULE_MODIFY, icon: CalendarClock },
    { title: "Change Assignment", description: "Reassign a doctor to different clinics or shifts.", href: APP_URLS.DASHBOARD_DOCTOR_REASSIGN, icon: RefreshCcw },
    { title: "Mark Exit", description: "Process a doctor's departure and revoke access.", href: APP_URLS.DASHBOARD_DOCTOR_EXIT, icon: LogOut },
    { title: "Lookup Doctor Database", description: "View Doctors Registered in this system", href: APP_URLS.DASHBOARD_DOCTOR_LOOKUP, icon: SearchIcon },
];

export const DOCTOR_MODULE_OPTIONS: Record<Role, typeof ALL_DOCTOR_OPTIONS> = {
    OWNER: ALL_DOCTOR_OPTIONS,
    MANAGER: ALL_DOCTOR_OPTIONS,
};