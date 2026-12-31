"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Stethoscope,
    MapPin,
    AlertCircle,
    Plus,
} from "lucide-react";

import { getDoctorsListAction } from "@/actions/doctors/getDoctorsListAction";
import { useDoctorStore } from "@/shared/state-management/stores/doctor-store";
import FullScreenLoader from "@/components/ui/Loader";
import { APP_URLS } from "@/shared/config/constants/urls";

export default function DoctorsListPage() {
    const { setDoctors } = useDoctorStore();

    const { data: fetchedDoctors, isLoading, error } = useQuery({
        queryKey: ["doctors", "list"],
        queryFn: getDoctorsListAction,
    });

    // Sync fetched data to the Zustand store for use in other pages
    useEffect(() => {
        if (fetchedDoctors) {
            setDoctors(fetchedDoctors);
        }
    }, [fetchedDoctors, setDoctors]);

    if (isLoading) return <FullScreenLoader />;

    if (error) {
        return (
            <div
                className={`max-w-lg mx-auto mt-10 p-6 rounded-xl border text-center animate-fade-slide-up ${
                    "bg-danger-surface border-danger-border text-danger"
                }`}
            >
                <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
                <h3 className="font-semibold">Failed to load doctors</h3>
                <p className="text-sm mt-1 opacity-90">{error.message}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">

            {/* ===== Header & Navigation ===== */}
            <div className="space-y-4 animate-fade-slide-up">
                <Link
                    href={APP_URLS.DASHBOARD_DOCTORS}
                    className={`group inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                    transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    ${
                        "border-border-control bg-surface-control text-muted-foreground hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                    }`}
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Doctor Module
                </Link>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                            Doctors{" "}
                            <span
                                className={`bg-clip-text text-transparent ${
                                    "bg-gradient-to-r from-gradient-from to-gradient-to"
                                }`}
                            >
                                List
                            </span>
                        </h1>
                        <p className={`text-sm mt-1 text-muted-foreground`}>
                            Manage all doctors registered under your account.
                        </p>
                    </div>

                    <Link
                        href={APP_URLS.DASHBOARD_DOCTOR_CREATE}
                        className={`inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-4 py-2.5 rounded-lg text-sm font-semibold
                        transition-all duration-200 ease-out
                        hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-focus-offset"
                        }`}
                    >
                        <Plus className="w-4 h-4" />
                        Add Doctor
                    </Link>
                </div>
            </div>

            {/* ===== Empty State ===== */}
            {!fetchedDoctors || fetchedDoctors.length === 0 ? (
                <div
                    className={`max-w-lg mx-auto mt-10 p-8 sm:p-12 rounded-2xl border text-center shadow-lg animate-fade-slide-up ${
                        "bg-surface border-border shadow-card"
                    }`}
                >
                    <div
                        className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                            "bg-accent-soft-strong ring-2 ring-accent-ring text-accent-medium"
                        }`}
                    >
                        <Stethoscope className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">No doctors found</h3>
                    <p className={`text-sm mb-6 text-muted-foreground`}>
                        You haven&apos;t registered any doctors yet. Add your first doctor to get started.
                    </p>
                    <Link
                        href={APP_URLS.DASHBOARD_DOCTOR_CREATE}
                        className={`inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-sm font-semibold
                        transition-all duration-200 ease-out
                        hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
                        }`}
                    >
                        <Plus className="w-4 h-4" />
                        Add Doctor
                    </Link>
                </div>
            ) : (
                /* ===== Doctors Grid ===== */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {fetchedDoctors.map((doctor, index) => (
                        <div
                            key={doctor.doctorId}
                            style={{ animationDelay: `${index * 50}ms` }}
                            className={`p-5 rounded-xl border shadow-sm flex flex-col
                            transition-all duration-200 ease-out
                            hover:-translate-y-1 hover:shadow-lg
                            animate-fade-slide-up
                            ${
                                "bg-surface border-border shadow-card hover:border-border-hover-soft hover:shadow-card-hover"
                            }`}
                        >
                            {/* Doctor header */}
                            <div className="flex items-start gap-3 mb-4">
                                <div
                                    className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
                                        "bg-accent-soft text-accent-medium ring-1 ring-accent-border"
                                    }`}
                                >
                                    <Stethoscope className="w-6 h-6" />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h3 className="font-semibold text-lg leading-tight truncate">
                                        {doctor.fullName}
                                    </h3>
                                    <span
                                        className={`inline-block mt-1 font-mono text-[10px] px-1.5 py-0.5 rounded ring-1 truncate max-w-full ${
                                            "bg-surface-label text-muted-foreground ring-muted-border"
                                        }`}
                                        title={doctor.doctorId.toString()}
                                    >
                                        {doctor.doctorId}
                                    </span>
                                </div>
                            </div>

                            {/* Assigned Clinics */}
                            <div
                                className={`mt-auto border-t pt-4 ${
                                    "border-border-subtle"
                                }`}
                            >
                                <h4
                                    className={`text-[10px] font-semibold uppercase tracking-wider mb-3 ${
                                        "text-muted-foreground"
                                    }`}
                                >
                                    Assigned Clinics
                                </h4>

                                {doctor.clinics.length === 0 ? (
                                    <span
                                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ring-1 ${
                                            "bg-warning-surface text-warning ring-warning-ring-soft"
                                        }`}
                                    >
                                        Not Assigned Yet
                                    </span>
                                ) : (
                                    <div className="flex flex-col gap-2">
                                        {doctor.clinics.map((clinic) => (
                                            <div
                                                key={clinic.clinicId}
                                                className={`flex flex-col p-2.5 rounded-lg border transition-colors ${
                                                    "bg-surface-card-subtle border-border-neutral-subtle hover:border-border-hover-muted hover:bg-accent-tint"
                                                }`}
                                            >
                                                <span className="text-sm font-medium truncate">
                                                    {clinic.clinicName}
                                                </span>
                                                <div
                                                    className={`flex items-center text-xs mt-0.5 ${
                                                        "text-foreground-tertiary"
                                                    }`}
                                                >
                                                    <MapPin className="w-3 h-3 mr-1 shrink-0" />
                                                    <span className="truncate">
                                                        {clinic.clinicLocation}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}