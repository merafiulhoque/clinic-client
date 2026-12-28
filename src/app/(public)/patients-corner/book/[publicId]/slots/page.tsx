"use client";

import { use, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
    ArrowLeft,
    Clock,
    CalendarCheck,
    AlertCircle,
} from "lucide-react";

import { getSlotsAction, bookSlotAction } from "@/actions/public/booking";
import { BookingFormData } from "@/shared/types/schemas";
import { minutesToTime } from "@/shared/utils/formatTime";
import { showToast } from "@/shared/state-management/stores/toast-store";
import { APP_URLS } from "@/shared/config/constants/urls";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import FullScreenLoader from "@/components/ui/Loader";
import { PatientBookingForm } from "@/components/re-usables/PatientBookingForm";
import { AppointmentPaymentOptions } from "@/components/re-usables/AppointmentPaymentOptions";
import { AppointmentInfo, PublicSlot } from "@/shared/types";

export default function ViewSlotsPage({
    params,
    searchParams,
}: {
    params: Promise<{ publicId: string }>;
    searchParams: Promise<{ date: string }>;
}) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const { publicId } = use(params);
    const { date } = use(searchParams);

    const [selectedSlot, setSelectedSlot] = useState<PublicSlot | null>(null);
    const [bookedAppointment, setBookedAppointment] =
        useState<AppointmentInfo | null>(null);

    const {
        data: slots,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["doctor-slots", publicId, date],
        queryFn: () => getSlotsAction(publicId, date),
        enabled: !!date,
    });

    const handleSlotSelect = (slot: PublicSlot) => {
        setSelectedSlot(slot);
    };

    const onSubmit = async (data: BookingFormData) => {
        try {
            const response = await bookSlotAction(data);
            setBookedAppointment(response as AppointmentInfo);
            showToast({
                text: "Slot reserved! Please complete your payment within 30 minutes.",
                bgColor: "bg-amber-600",
            });
        } catch (err: unknown) {
            showToast({
                text: err instanceof Error ? err.message : "Failed to book appointment",
                bgColor: "bg-red-600",
            });
        }
    };

    // ===== Payment Options View =====
    if (bookedAppointment) {
        return (
            <div
                className={`min-h-screen px-4 py-10 transition-colors duration-500 ${
                    isDark ? "bg-black text-white" : "bg-[#fdfcfb] text-black"
                }`}
            >
                <AppointmentPaymentOptions appointment={bookedAppointment} />
            </div>
        );
    }

    return (
        <div
            className={`relative min-h-screen transition-colors duration-500 ${
                isDark ? "bg-black text-white" : "bg-[#fdfcfb] text-black"
            }`}
        >
            {/* ===== Background Decor ===== */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                    className={`absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl opacity-30 ${
                        isDark ? "bg-emerald-500" : "bg-amber-200"
                    }`}
                />
                <div
                    className={`absolute -bottom-32 -right-32 h-96 w-96 rounded-full blur-3xl opacity-25 ${
                        isDark ? "bg-amber-400" : "bg-indigo-300"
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

            {/* ===== Content ===== */}
            <div className="relative z-10 max-w-2xl mx-auto px-4 py-8 sm:py-10 space-y-6">
                {/* Back + Header */}
                <div className="space-y-4 animate-fade-slide-up">
                    <Link
                        href={APP_URLS.PATIENTS_CORNER}
                        className={`group inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                        transition-all duration-200
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            isDark
                                ? "border-zinc-700 bg-zinc-900/50 text-zinc-400 hover:border-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                                : "border-zinc-300 bg-white text-zinc-600 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
                        }`}
                    >
                        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                        Back to Patients Corner
                    </Link>

                    <div className="flex items-center gap-4">
                        <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                                isDark
                                    ? "bg-emerald-500/10 ring-emerald-500/30 text-emerald-400"
                                    : "bg-indigo-50 ring-indigo-200 text-indigo-600"
                            }`}
                        >
                            <CalendarCheck className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                                Available Time{" "}
                                <span
                                    className={`bg-clip-text text-transparent ${
                                        isDark
                                            ? "bg-gradient-to-r from-emerald-400 to-amber-300"
                                            : "bg-gradient-to-r from-indigo-500 to-amber-500"
                                    }`}
                                >
                                    Slots
                                </span>
                            </h1>
                            <p className={`text-sm mt-1 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                                Showing available times for:{" "}
                                <span className="font-semibold text-amber-500">{date}</span>
                            </p>
                        </div>
                    </div>
                </div>

                {/* ===== Slots ===== */}
                <div className="flex flex-col gap-4 animate-fade-slide-up" style={{ animationDelay: "0.05s" }}>
                    {isLoading ? (
                        <FullScreenLoader message="Checking available times..." />
                    ) : isError ? (
                        <div
                            className={`p-6 rounded-2xl border text-center ${
                                isDark
                                    ? "bg-red-500/10 border-red-500/30 text-red-300"
                                    : "bg-red-50 border-red-200 text-red-700"
                            }`}
                        >
                            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
                            <h3 className="font-semibold">Failed to load slots</h3>
                            <p className="text-sm mt-1 opacity-90">
                                {error instanceof Error ? error.message : "Failed to load"}
                            </p>
                        </div>
                    ) : !slots || slots.length === 0 ? (
                        <div
                            className={`p-8 rounded-2xl border text-center ${
                                isDark
                                    ? "bg-zinc-900/60 border-emerald-500/20"
                                    : "bg-white border-amber-200"
                            }`}
                        >
                            <Clock
                                className={`w-8 h-8 mx-auto mb-2 ${
                                    isDark ? "text-zinc-600" : "text-zinc-400"
                                }`}
                            />
                            <p className={`text-sm ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                                No available slots found for this date.
                            </p>
                        </div>
                    ) : (
                        <div>
                            <h2
                                className={`text-sm font-semibold uppercase tracking-wider mb-3 flex items-center gap-2 ${
                                    isDark ? "text-zinc-400" : "text-zinc-600"
                                }`}
                            >
                                <Clock
                                    className={`w-4 h-4 ${
                                        isDark ? "text-emerald-400" : "text-indigo-500"
                                    }`}
                                />
                                Select a Time Slot
                            </h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                                {slots.map((slot, index) => {
                                    const isSelected =
                                        selectedSlot?.scheduleId === slot.scheduleId;
                                    return (
                                        <button
                                            key={slot.scheduleId}
                                            onClick={() => handleSlotSelect(slot)}
                                            style={{ animationDelay: `${index * 30}ms` }}
                                            className={`group relative p-4 rounded-xl border-2 font-semibold text-sm
                                            transition-all duration-200 ease-out
                                            hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]
                                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                                            animate-fade-slide-up
                                            ${
                                                isSelected
                                                    ? isDark
                                                        ? "bg-gradient-to-br from-emerald-500 to-emerald-600 text-black border-emerald-400 shadow-lg shadow-emerald-500/30 focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                                                        : "bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-indigo-400 shadow-lg shadow-indigo-500/30 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
                                                    : isDark
                                                    ? "bg-zinc-900/60 text-zinc-200 border-emerald-500/20 hover:border-emerald-400/60 hover:bg-emerald-500/5 focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                                                    : "bg-white text-zinc-700 border-amber-200 hover:border-indigo-400 hover:bg-indigo-50 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
                                            }`}
                                        >
                                            {minutesToTime(slot.availableTime)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* ===== Booking Form ===== */}
                {selectedSlot && (
                    <PatientBookingForm
                        scheduleId={selectedSlot.scheduleId}
                        appointmentDate={date}
                        slotLabel={minutesToTime(selectedSlot.availableTime)}
                        onSubmit={onSubmit}
                        submitLabel="Confirm Appointment"
                    />
                )}
            </div>
        </div>
    );
}