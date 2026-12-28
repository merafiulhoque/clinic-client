"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
    ArrowLeft,
    Users,
    UserSquare2,
    AlertCircle,
} from "lucide-react";

import { useClinicStore } from "@/shared/state-management/stores/clinic-store";
import { useClinicMemberStore } from "@/shared/state-management/stores/clinic-member-store";
import { getClinicMembersAction } from "@/actions/clinic-members/getMembers";
import { APP_URLS } from "@/shared/config/constants/urls";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import FullScreenLoader from "@/components/ui/Loader";

// Role badge colors — theme-aware
const rolePill = (role: string, isDark: boolean) => {
    switch (role) {
        case "MANAGER":
            return "bg-accent-soft text-accent-hover ring-accent-border";
        case "RECEPTIONIST":
            return "bg-warning-surface text-warning ring-warning-ring-soft";
        case "STAFF":
            return isDark
                ? "bg-sky-500/10 text-sky-300 ring-sky-500/30"
                : "bg-sky-50 text-sky-700 ring-sky-300";
        default:
            return "bg-surface-inset text-foreground-secondary ring-border-control";
    }
};

export default function ViewClinicMembersPage() {
    const { activeClinic } = useClinicStore();
    const { membersByClinic, setMembers } = useClinicMemberStore();
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const clinicId = activeClinic?.clinicId;
    const zustandMembers = clinicId ? membersByClinic[clinicId] : undefined;

    const {
        data: fetchedMembers,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["clinic-members", clinicId],
        queryFn: async () => {
            if (!clinicId) return [];
            const result = await getClinicMembersAction(clinicId);
            setMembers(clinicId, result);
            return result;
        },
        enabled: !!clinicId && !zustandMembers,
    });

    if (!activeClinic) {
        return (
            <div
                className={`p-6 rounded-xl border max-w-md mx-auto mt-10 text-center animate-fade-slide-up ${
                    "bg-danger-surface border-danger-border text-danger"
                }`}
            >
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
                <p className="text-sm font-medium">
                    Please select a clinic first from the dashboard.
                </p>
            </div>
        );
    }

    const displayMembers = zustandMembers || fetchedMembers;

    return (
        <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">

            {/* ===== Header ===== */}
            <div className="space-y-4 animate-fade-slide-up">
                <Link
                    href={APP_URLS.OWNER_CLINIC_MEMBERS}
                    className={`group inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                    transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    ${
                        "border-border-control bg-surface-control text-muted-foreground hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                    }`}
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Staff Management
                </Link>

                <div className="flex items-center gap-4">
                    <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                            "bg-accent-soft ring-accent-border text-accent"
                        }`}
                    >
                        <Users className="h-5 w-5" />
                    </div>
                    <div className="space-y-1 min-w-0">
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                            View Clinic{" "}
                            <span
                                className={`bg-clip-text text-transparent ${
                                    "bg-gradient-to-r from-gradient-from to-gradient-to"
                                }`}
                            >
                                Members
                            </span>
                        </h1>
                        <p className={`text-sm truncate text-muted-foreground`}>
                            Displaying members for:{" "}
                            <span className="font-semibold">
                                {activeClinic.clinicName}
                            </span>
                        </p>
                    </div>
                </div>
            </div>

            {/* ===== Content ===== */}
            <div className="flex flex-col gap-4">
                {isLoading && !zustandMembers ? (
                    <FullScreenLoader message="Loading clinic members..." />
                ) : isError ? (
                    <div
                        className={`p-6 rounded-xl border text-center animate-fade-slide-up ${
                            "bg-danger-surface border-danger-border text-danger"
                        }`}
                    >
                        <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
                        <h3 className="font-semibold">Failed to load members</h3>
                        <p className="text-sm mt-1 opacity-90">
                            {error instanceof Error ? error.message : "Unknown error"}
                        </p>
                    </div>
                ) : !displayMembers || displayMembers.length === 0 ? (
                    <div
                        className={`max-w-lg mx-auto mt-4 p-8 rounded-2xl border text-center shadow-lg animate-fade-slide-up ${
                            "bg-surface border-border shadow-card"
                        }`}
                    >
                        <div
                            className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                                "bg-accent-soft-strong ring-2 ring-accent-ring text-accent-medium"
                            }`}
                        >
                            <Users className="w-8 h-8" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">No clinic members found</h3>
                        <p className={`text-sm text-muted-foreground`}>
                            No members have been added to this clinic yet.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {displayMembers.map((member, index) => (
                            <div
                                key={member.id}
                                style={{ animationDelay: `${index * 50}ms` }}
                                className={`p-5 rounded-xl border shadow-sm flex flex-col gap-3
                                transition-all duration-200 ease-out
                                hover:-translate-y-1 hover:shadow-lg
                                animate-fade-slide-up
                                ${
                                    "bg-surface border-border shadow-card hover:border-border-hover-soft hover:shadow-card-hover"
                                }`}
                            >
                                {/* Top: icon + name + role */}
                                <div className="flex items-start gap-3">
                                    <div
                                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                            "bg-accent-soft text-accent-medium ring-1 ring-accent-border"
                                        }`}
                                    >
                                        <UserSquare2 className="w-5 h-5" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-semibold text-base leading-tight truncate">
                                            {member.name || "Unnamed Member"}
                                        </h3>
                                        <span
                                            className={`inline-block mt-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ring-1 ${rolePill(
                                                member.role,
                                                isDark
                                            )}`}
                                        >
                                            {member.role}
                                        </span>
                                    </div>
                                </div>

                                {/* Member ID */}
                                <div
                                    className={`mt-auto border-t pt-3 ${
                                        "border-border-subtle"
                                    }`}
                                >
                                    <span
                                        className={`inline-block font-mono text-[10px] px-1.5 py-0.5 rounded ring-1 max-w-full truncate ${
                                            "bg-surface-label text-muted-foreground ring-muted-border"
                                        }`}
                                        title={String(member.id)}
                                    >
                                        Member ID: {member.id}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}