// src/shared/config/permissions/routePermissions.ts

import { Role } from "@/shared/types";


export const ROUTE_PERMISSIONS: Record<string, Role[]> = {
    "/dashboard": [Role.OWNER, Role.MANAGER],
    "/clinics": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors/add": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors/list": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors/assign": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors/schedule/create": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors/schedule/modify": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors/reassign": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors/exit": [Role.OWNER, Role.MANAGER],
    "/dashboard/doctors/all-doctors-lookup": [Role.OWNER, Role.MANAGER],

    "/dashboard/members": [Role.OWNER],
    "/dashboard/members/create": [Role.OWNER],
    "/dashboard/members/view": [Role.OWNER],
    "/dashboard/members/assign": [Role.OWNER],
    "/dashboard/members/modify": [Role.OWNER],

    "/dashboard/patient-module": [Role.OWNER, Role.MANAGER],
    "/dashboard/patient-module/queue": [Role.OWNER, Role.MANAGER],
    "/dashboard/patient-module/appointments": [Role.OWNER, Role.MANAGER],
    "/dashboard/patient-module/walk-in": [Role.OWNER, Role.MANAGER],
    "/dashboard/patient-module/lookup": [Role.OWNER, Role.MANAGER],
};