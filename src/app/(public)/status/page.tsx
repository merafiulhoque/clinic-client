"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
    ArrowLeft,
    Calendar,
    CalendarCheck,
    ChevronRight,
    Search,
    Stethoscope,
    AlertCircle,
    User,
    Phone,
    Loader2,
} from "lucide-react";

import {
    getAppointmentsSchema,
    GetAppointmentsType,
} from "@/shared/types/schemas";
import {
    AppointmentOtpResponse,
    ViewAppointments,
    ViewAppointmentStatusType,
} from "@/shared/types";
import { APP_URLS } from "@/shared/config/constants/urls";
import { showToast } from "@/shared/state-management/stores/toast-store";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { AppointmentOtpModal } from "@/components/re-usables/AppointmentOtpModal";
import { AppointmentStatusReceipt } from "@/components/re-usables/AppointmentStatusReceipt";
import { sendAppointmentOtpAction } from "@/actions/appointments/appointmentOTP";
import { getAppointmentStatusAction } from "@/actions/appointments/getAppointmentDetails";
import FullScreenLoader from "@/components/ui/Loader";

const formatShortDate = (value: Date | string) => {
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export default function AppointmentStatusPage() {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const [otpSession, setOtpSession] = useState<{
        otpData: AppointmentOtpResponse;
        phone: string;
    } | null>(null);

    const [appointments, setAppointments] = useState<ViewAppointments[] | null>(
        null
    );
    const [selectedAppointmentId, setSelectedAppointmentId] = useState<
        number | null
    >(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<GetAppointmentsType>({
        resolver: zodResolver(getAppointmentsSchema),
    });

    // 1. Send OTP after validating name + phone
    const sendOtpMutation = useMutation({
        mutationFn: (data: GetAppointmentsType) => sendAppointmentOtpAction(data),
        onSuccess: (result, variables) => {
            if (!result.success) {
                showToast({
                    text: result.message || "Failed to send OTP",
                    bgColor: "bg-red-600",
                });
                return;
            }

            setOtpSession({
                otpData: result.data,
                phone: variables.phone,
            });

            showToast({
                text: `[DEV] OTP sent (valid for ${result.data.validFor} mins) — OTP: ${result.data.otp}`,
                bgColor: "bg-emerald-600",
            });
        },
    });

    // 2. Fetch full status details when "View Details" is clicked
    const appointmentDetailsQuery = useQuery<ViewAppointmentStatusType>({
        queryKey: ["appointment-status-details", selectedAppointmentId],
        queryFn: () => getAppointmentStatusAction(selectedAppointmentId!),
        enabled: selectedAppointmentId !== null,
    });

    const onRequestOtp = (data: GetAppointmentsType) => {
        sendOtpMutation.mutate(data);
    };

    const isPending = sendOtpMutation.isPending;

    // Shared input/label helpers
    const inputClass = (hasError?: boolean) =>
        `peer flex h-12 w-full rounded-lg border-2 bg-transparent pl-10 pr-3 pt-5 pb-1 text-sm transition-all duration-200
        focus:outline-none disabled:cursor-not-allowed disabled:opacity-50
        ${
            isDark
                ? `border-zinc-700 text-white placeholder:text-transparent
                   hover:border-zinc-500
                   focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30
                   ${hasError ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`
                : `border-zinc-300 text-black placeholder:text-transparent
                   hover:border-amber-400
                   focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30
                   ${hasError ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`
        }`;

    const labelClass = (hasError?: boolean) =>
        `absolute left-3 top-1 pl-6 text-[11px] font-medium transition-all duration-200 pointer-events-none
        peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal
        peer-focus:top-1 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-medium
        ${
            isDark
                ? `text-zinc-500 peer-focus:text-emerald-400 peer-placeholder-shown:text-zinc-400
                   ${hasError ? "peer-focus:text-red-400" : ""}`
                : `text-zinc-500 peer-focus:text-indigo-600 peer-placeholder-shown:text-zinc-500
                   ${hasError ? "peer-focus:text-red-500" : ""}`
        }`;

    return (
        <div
            className={`relative min-h-screen transition-colors duration-500 print:bg-white print:p-0 print:text-black ${
                "bg-page-surface text-foreground"
            }`}
        >
            {/* ===== Background Decor (hidden on print) ===== */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden print:hidden">
                <div
                    className={`absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl opacity-30 ${
                        "bg-glow-primary"
                    }`}
                />
                <div
                    className={`absolute -bottom-32 -right-32 h-96 w-96 rounded-full blur-3xl opacity-25 ${
                        "bg-glow-secondary"
                    }`}
                />
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
                        backgroundSize: "40px 40px",
                    }}
                />
            </div>

            <div className="relative z-10 mx-auto max-w-2xl px-4 py-8 sm:py-10 space-y-6">

                {/* ===== Header ===== */}
                <div className="space-y-4 animate-fade-slide-up print:hidden">
                    <Link
                        href={APP_URLS.PATIENTS_CORNER}
                        className={`group inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                        transition-all duration-200
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            "border-border-control bg-surface-control text-muted-foreground hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                        }`}
                    >
                        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                        Back to Patients Corner
                    </Link>

                    <div className="flex items-center gap-4">
                        <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                                "bg-accent-soft ring-accent-border text-accent"
                            }`}
                        >
                            <CalendarCheck className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                                Check Appointment{" "}
                                <span
                                    className={`bg-clip-text text-transparent ${
                                        "bg-gradient-to-r from-gradient-from to-gradient-to"
                                    }`}
                                >
                                    Status
                                </span>
                            </h1>
                            <p className={`text-sm mt-1 text-muted-foreground`}>
                                Enter your name and phone number to receive an OTP and view your appointments.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ===== Detail View ===== */}
                {selectedAppointmentId !== null ? (
                    appointmentDetailsQuery.isLoading ? (
                        <FullScreenLoader message="Loading appointment details..." />
                    ) : appointmentDetailsQuery.isError ? (
                        <div
                            className={`p-6 rounded-2xl border text-center animate-fade-slide-up ${
                                "bg-danger-surface border-danger-border text-danger"
                            }`}
                        >
                            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
                            <h3 className="font-semibold">Failed to load appointment details</h3>
                            <p className="text-sm mt-1 opacity-90">
                                {appointmentDetailsQuery.error instanceof Error
                                    ? appointmentDetailsQuery.error.message
                                    : "Failed to load appointment details"}
                            </p>
                            <button
                                type="button"
                                onClick={() => setSelectedAppointmentId(null)}
                                className={`mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border
                                transition-all duration-200 active:scale-[0.98]
                                ${
                                    "border-border-control text-foreground-secondary hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover"
                                }`}
                            >
                                <ArrowLeft className="h-3.5 w-3.5" />
                                Back to Results
                            </button>
                        </div>
                    ) : appointmentDetailsQuery.data ? (
                        <AppointmentStatusReceipt
                            appointmentId={selectedAppointmentId}
                            details={appointmentDetailsQuery.data}
                            onBack={() => setSelectedAppointmentId(null)}
                            onPaymentVerified={() =>
                                appointmentDetailsQuery.refetch()
                            }
                        />
                    ) : null
                ) : (
                    <>
                        {/* ===== Search Form ===== */}
                        <form
                            onSubmit={handleSubmit(onRequestOtp)}
                            className={`p-5 sm:p-6 rounded-2xl border shadow-sm space-y-5 animate-fade-slide-up ${
                                "bg-surface border-border"
                            }`}
                            style={{ animationDelay: "0.05s" }}
                        >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {/* Name */}
                                <div>
                                    <div className="relative">
                                        <User
                                            className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none ${
                                                "text-foreground-placeholder"
                                            }`}
                                        />
                                        <input
                                            type="text"
                                            placeholder=" "
                                            disabled={isPending}
                                            {...register("name")}
                                            id="name"
                                            className={inputClass(!!errors.name)}
                                        />
                                        <label htmlFor="name" className={labelClass(!!errors.name)}>
                                            Patient Name
                                        </label>
                                    </div>
                                    {errors.name && (
                                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-500 animate-fade-slide-up">
                                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                            {errors.name.message}
                                        </p>
                                    )}
                                </div>

                                {/* Phone */}
                                <div>
                                    <div className="relative">
                                        <Phone
                                            className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none ${
                                                "text-foreground-placeholder"
                                            }`}
                                        />
                                        <input
                                            type="tel"
                                            placeholder=" "
                                            disabled={isPending}
                                            {...register("phone")}
                                            id="phone"
                                            className={inputClass(!!errors.phone)}
                                        />
                                        <label htmlFor="phone" className={labelClass(!!errors.phone)}>
                                            Phone Number
                                        </label>
                                    </div>
                                    {errors.phone && (
                                        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-500 animate-fade-slide-up">
                                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                            {errors.phone.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isPending}
                                className={`inline-flex items-center justify-center gap-2 h-11 w-full sm:w-auto px-6 rounded-lg text-sm font-semibold
                                transition-all duration-200 ease-out
                                hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                                disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0
                                ${
                                    "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
                                }`}
                            >
                                {isPending ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Search className="h-4 w-4" />
                                )}
                                {isPending ? "Sending OTP..." : "Search Appointments"}
                            </button>
                        </form>

                        {/* ===== Verified Appointments List ===== */}
                        {appointments !== null && (
                            <div
                                className="space-y-4 animate-fade-slide-up"
                                style={{ animationDelay: "0.1s" }}
                            >
                                <div className="flex items-center gap-2">
                                    <h2
                                        className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${
                                            "text-foreground-tertiary"
                                        }`}
                                    >
                                        Found Appointments
                                    </h2>
                                    <span
                                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                                            "border-border-control bg-surface-control text-muted-foreground"
                                        }`}
                                    >
                                        {appointments.length}
                                    </span>
                                </div>

                                {appointments.length === 0 ? (
                                    <div
                                        className={`max-w-lg mx-auto p-8 rounded-2xl border text-center ${
                                            "bg-surface border-border"
                                        }`}
                                    >
                                        <Calendar
                                            className={`w-10 h-10 mx-auto mb-3 ${
                                                "text-foreground-icon-muted"
                                            }`}
                                        />
                                        <h3 className="text-base font-semibold mb-1">
                                            No appointments found
                                        </h3>
                                        <p className={`text-sm text-muted-foreground`}>
                                            No appointments found matching these details.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {appointments.map((item, index) => (
                                            <div
                                                key={item.appointmentId}
                                                style={{ animationDelay: `${index * 40}ms` }}
                                                className={`flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border shadow-sm
                                                transition-all duration-200 hover:shadow-md
                                                animate-fade-slide-up
                                                ${
                                                    "bg-surface border-border hover:border-border-hover-soft"
                                                }`}
                                            >
                                                <div className="space-y-2 text-sm min-w-0 flex-1">
                                                    <div className="flex items-center gap-2 font-semibold flex-wrap">
                                                        <div
                                                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                                                "bg-accent-soft text-accent-medium ring-1 ring-accent-border"
                                                            }`}
                                                        >
                                                            <Stethoscope className="w-4 h-4" />
                                                        </div>
                                                        <span className="truncate">
                                                            {item.doctorName}
                                                        </span>
                                                        <span
                                                            className={`font-mono text-[10px] px-1.5 py-0.5 rounded ring-1 ${
                                                                "bg-surface-label text-muted-foreground ring-muted-border"
                                                            }`}
                                                        >
                                                            #{item.appointmentId}
                                                        </span>
                                                    </div>

                                                    <div
                                                        className={`flex flex-wrap items-center gap-4 text-xs ${
                                                            "text-foreground-tertiary"
                                                        }`}
                                                    >
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <Calendar className="h-3.5 w-3.5 shrink-0" />
                                                            Appointment:{" "}
                                                            {formatShortDate(item.appointmentDate)}
                                                        </span>
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <CalendarCheck className="h-3.5 w-3.5 shrink-0" />
                                                            Booked on:{" "}
                                                            {formatShortDate(item.bookedOn)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedAppointmentId(item.appointmentId)
                                                    }
                                                    className={`group inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border shrink-0
                                                    transition-all duration-200 active:scale-[0.98]
                                                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                                                    ${
                                                        "border-border-accent-strong text-accent-hover hover:bg-accent-soft hover:border-border-hover-solid focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                                                    }`}
                                                >
                                                    View Details
                                                    <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* ===== OTP Modal ===== */}
            {otpSession && (
                <AppointmentOtpModal
                    key={otpSession.otpData.uuid}
                    otpData={otpSession.otpData}
                    phone={otpSession.phone}
                    isDark={isDark}
                    onClose={() => setOtpSession(null)}
                    onVerified={(verifiedAppointments) => {
                        setOtpSession(null);
                        setSelectedAppointmentId(null);
                        setAppointments(verifiedAppointments);
                    }}
                />
            )}
        </div>
    );
}