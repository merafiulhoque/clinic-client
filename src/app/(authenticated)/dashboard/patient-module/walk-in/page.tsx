"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    ArrowLeft,
    CheckCircle2,
    Clock,
    CalendarDays,
    AlertCircle,
    Stethoscope,
} from "lucide-react";

import { useClinicStore } from "@/shared/state-management/stores/clinic-store";
import { showToast } from "@/shared/state-management/stores/toast-store";
import { APP_URLS } from "@/shared/config/constants/urls";
import { minutesToTime } from "@/shared/utils/formatTime";
import { BookingFormData } from "@/shared/types/schemas";
import { TodayScheduleItem, WalkinBookingResult } from "@/shared/types";
import { getTodaySchedulesAction } from "@/actions/patient-module/getTodaySchedule";
import { createWalkinBookingAction } from "@/actions/patient-module/createWalkinBooking";
import { PatientBookingForm } from "@/components/re-usables/PatientBookingForm";
import FullScreenLoader from "@/components/ui/Loader";

const getTodayDate = () => new Date().toISOString().split("T")[0];

const getDoctorFullName = (s: TodayScheduleItem) =>
    [s.firstName, s.middleName, s.lastName].filter(Boolean).join(" ");

export default function WalkInAppointmentPage() {
    const { activeClinic } = useClinicStore();
    const queryClient = useQueryClient();

    const todayDate = getTodayDate();
    const [selectedSchedule, setSelectedSchedule] = useState<TodayScheduleItem | null>(null);
    const [bookingResult, setBookingResult] = useState<WalkinBookingResult | null>(null);

    const {
        data: schedules,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["clinic", "today-schedules", activeClinic?.clinicId],
        queryFn: () => getTodaySchedulesAction(activeClinic!.clinicId),
        enabled: !!activeClinic?.clinicId,
        staleTime: 30 * 1000,
    });

    const walkinMutation = useMutation({
        mutationFn: (data: BookingFormData) => createWalkinBookingAction(data),
        onSuccess: (result) => {
            setBookingResult(result);
            queryClient.invalidateQueries({
                queryKey: ["clinic", "today-schedules", activeClinic?.clinicId],
            });
            queryClient.invalidateQueries({
                queryKey: ["clinic", "appointments", activeClinic?.clinicId],
            });
            queryClient.invalidateQueries({
                queryKey: ["clinic", "stats", activeClinic?.clinicId],
            });
        },
        onError: (err: Error) => {
            showToast({
                text: err.message || "Failed to book walk-in appointment",
                bgColor: "bg-red-600",
            });
        },
    });

    const handleReset = () => {
        setBookingResult(null);
        setSelectedSchedule(null);
    };

    // ===== SUCCESS STATE =====
    if (bookingResult) {
        return (
            <div className="max-w-xl mx-auto w-full">
                <div
                    className={`rounded-2xl border shadow-xl p-6 sm:p-8 space-y-6 animate-fade-slide-up ${
                        "bg-surface border-border shadow-card"
                    }`}
                >
                    {/* Header */}
                    <div className="flex flex-col items-center text-center gap-3">
                        <div
                            className={`flex h-16 w-16 items-center justify-center rounded-full ring-2 ${
                                "bg-success-surface ring-success-ring-soft text-success"
                            }`}
                        >
                            <CheckCircle2 className="h-8 w-8" />
                        </div>
                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                            Walk-In Appointment{" "}
                            <span
                                className={`bg-clip-text text-transparent ${
                                    "bg-gradient-to-r from-gradient-from to-gradient-to"
                                }`}
                            >
                                Confirmed
                            </span>
                        </h1>
                    </div>

                    {/* Details */}
                    <div
                        className={`rounded-xl border p-4 sm:p-5 space-y-2 text-sm ${
                            "bg-surface-card-subtle border-border-neutral-subtle"
                        }`}
                    >
                        <DetailRow label="Patient" value={bookingResult.patientName} />
                        <DetailRow label="Doctor" value={`${bookingResult.doctorName}`} />
                        <DetailRow
                            label="Clinic"
                            value={`${bookingResult.clinicName} (${bookingResult.clinicLocation})`}

                        />
                        <DetailRow label="Date" value={bookingResult.appointmentDate} />
                        <DetailRow label="Time" value={bookingResult.appointmentTime} />
                        <DetailRow
                            label="Status"
                            value={bookingResult.AppointmentStatus}

                            isStatus
                        />
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            type="button"
                            onClick={handleReset}
                            className={`flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg text-sm font-semibold
                            transition-all duration-200 ease-out
                            hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                            ${
                                "border-2 border-border-accent-strong text-accent-hover hover:bg-accent-soft hover:border-border-hover-solid focus-visible:ring-focus-ring focus-visible:ring-offset-action-offset"
                            }`}
                        >
                            Book Another Walk-In
                        </button>
                        <Link
                            href={APP_URLS.DASHBOARD_PATIENT_APPOINTMENTS}
                            className={`flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg text-sm font-semibold
                            transition-all duration-200 ease-out
                            hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                            ${
                                "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
                            }`}
                        >
                            View Appointments
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // ===== MAIN FORM STATE =====
    return (
        <div className="max-w-3xl mx-auto w-full space-y-8">

            {/* ===== Header ===== */}
            <div className="space-y-4 animate-fade-slide-up">
                <Link
                    href={APP_URLS.DASHBOARD_PATIENT_MODULE}
                    className={`group inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                    transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    ${
                        "border-border-control bg-surface-control text-muted-foreground hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                    }`}
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Patient Module
                </Link>

                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                        Walk-In{" "}
                        <span
                            className={`bg-clip-text text-transparent ${
                                "bg-gradient-to-r from-gradient-from to-gradient-to"
                            }`}
                        >
                            Appointment
                        </span>
                    </h1>
                    <p className={`text-sm mt-1 text-muted-foreground`}>
                        Today&apos;s schedules ({todayDate})
                        {activeClinic?.clinicName ? (
                            <>
                                {" — "}
                                <span className="font-semibold">{activeClinic.clinicName}</span>
                            </>
                        ) : null}
                    </p>
                </div>
            </div>

            {/* ===== Step 1: Select Doctor Schedule ===== */}
            <div className="space-y-3 animate-fade-slide-up" style={{ animationDelay: "0.05s" }}>
                <h2
                    className={`text-[11px] font-semibold uppercase tracking-[0.18em] flex items-center gap-2 ${
                        "text-muted-foreground"
                    }`}
                >
                    <span
                        className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold ${
                            "bg-accent-soft text-accent-hover ring-1 ring-accent-border"
                        }`}
                    >
                        1
                    </span>
                    Select Doctor Schedule
                </h2>

                {isLoading ? (
                    <FullScreenLoader message="Loading today's schedules..." />
                ) : isError ? (
                    <div
                        className={`p-6 rounded-2xl border text-center ${
                            "bg-danger-surface border-danger-border text-danger"
                        }`}
                    >
                        <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
                        <h3 className="font-semibold">Failed to load schedules</h3>
                        <p className="text-sm mt-1 opacity-90">
                            {error instanceof Error ? error.message : "Failed to load schedules"}
                        </p>
                    </div>
                ) : !schedules || schedules.length === 0 ? (
                    <div
                        className={`max-w-lg mx-auto p-8 rounded-2xl border text-center ${
                            "bg-surface border-border"
                        }`}
                    >
                        <CalendarDays
                            className={`w-10 h-10 mx-auto mb-3 ${
                                "text-foreground-icon-muted"
                            }`}
                        />
                        <h3 className="text-lg font-semibold mb-1">No active schedules today</h3>
                        <p className={`text-sm text-muted-foreground`}>
                            There are no doctor schedules available for today.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {schedules.map((schedule, index) => {
                            const isSelected = selectedSchedule?.id === schedule.id;
                            return (
                                <button
                                    key={schedule.id}
                                    type="button"
                                    onClick={() => setSelectedSchedule(schedule)}
                                    style={{ animationDelay: `${0.1 + index * 0.04}s` }}
                                    className={`group relative flex flex-col items-start gap-3 p-4 rounded-xl border text-left
                                    transition-all duration-200 ease-out
                                    hover:-translate-y-0.5 hover:shadow-md
                                    active:translate-y-0 active:scale-[0.99]
                                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                                    animate-fade-slide-up
                                    ${
                                        isSelected
                                            ? "bg-accent-soft border-border-hover ring-2 ring-accent-ring shadow-card-hover shadow-md focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                                            : "bg-surface border-border hover:border-border-hover-soft focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                                    }`}
                                >
                                    {/* Selected checkmark */}
                                    {isSelected && (
                                        <span
                                            className={`absolute top-3 right-3 inline-flex h-5 w-5 items-center justify-center rounded-full ${
                                                "bg-accent-strong text-action-foreground"
                                            }`}
                                        >
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                        </span>
                                    )}

                                    {/* Doctor header */}
                                    <div className="flex items-start gap-3 w-full pr-8">
                                        <div
                                            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                                "bg-accent-soft text-accent-medium ring-1 ring-accent-border"
                                            }`}
                                        >
                                            <Stethoscope className="w-5 h-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-base font-semibold truncate">
                                                {getDoctorFullName(schedule)}
                                            </p>
                                            <span
                                                className={`inline-block mt-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ring-1 ${
                                                    "bg-warning-surface text-warning ring-warning-border"
                                                }`}
                                            >
                                                {schedule.qualification}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Time info */}
                                    <div
                                        className={`flex items-center gap-1.5 text-xs ${
                                            "text-foreground-secondary"
                                        }`}
                                    >
                                        <Clock
                                            className={`w-3.5 h-3.5 ${
                                                "text-accent-medium"
                                            }`}
                                        />
                                        <span className="font-mono">
                                            {minutesToTime(schedule.startTime)} –{" "}
                                            {minutesToTime(schedule.endTime)}
                                        </span>
                                    </div>

                                    {/* Booked status */}
                                    <div
                                        className={`text-xs ${
                                            "text-zinc-500"
                                        }`}
                                    >
                                        {schedule.lastAppointmentEnd !== null
                                            ? `Booked till ${minutesToTime(
                                                  schedule.lastAppointmentEnd
                                              )}`
                                            : "No bookings yet"}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ===== Step 2: Patient Booking Form ===== */}
            {selectedSchedule && (
                <div
                    className="space-y-3 animate-fade-slide-up"
                    style={{ animationDelay: "0.1s" }}
                >
                    <h2
                        className={`text-[11px] font-semibold uppercase tracking-[0.18em] flex items-center gap-2 ${
                            "text-muted-foreground"
                        }`}
                    >
                        <span
                            className={`inline-flex h-5 w-5 items-center justify-center rounded-md text-[10px] font-bold ${
                                "bg-accent-soft text-accent-hover ring-1 ring-accent-border"
                            }`}
                        >
                            2
                        </span>
                        Enter Patient Details
                    </h2>
                    <div
                        className={`rounded-2xl border shadow-sm p-4 sm:p-6 ${
                            "bg-surface border-border"
                        }`}
                    >
                        <PatientBookingForm
                            scheduleId={selectedSchedule.id}
                            appointmentDate={todayDate}
                            slotLabel={`${minutesToTime(
                                selectedSchedule.startTime
                            )} - ${minutesToTime(selectedSchedule.endTime)}`}
                            onSubmit={(data) =>
                                walkinMutation.mutateAsync(data).then(() => {})
                            }
                            submitLabel="Book Walk-In"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

// ===== Helper: Detail Row =====
function DetailRow({
    label,
    value,
    isStatus,
}: {
    label: string;
    value: string;
    isStatus?: boolean;
}) {
    return (
        <div className="flex items-start justify-between gap-3">
            <span className={`text-xs font-medium text-zinc-500`}>
                {label}
            </span>
            {isStatus ? (
                <span
                    className={`text-[10px] font-semibold uppercase tracking-wide px-2 py-0.5 rounded ring-1 ${
                        "bg-success-surface text-success ring-success-border"
                    }`}
                >
                    {value}
                </span>
            ) : (
                <span className={`text-sm font-medium text-right text-foreground`}>
                    {value}
                </span>
            )}
        </div>
    );
}
