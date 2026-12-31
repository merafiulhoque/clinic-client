"use client";

import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
    ArrowLeft,
    Calendar,
    CalendarDays,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    Clock,
    Stethoscope,
} from "lucide-react";

import { useClinicStore } from "@/shared/state-management/stores/clinic-store";
import { ViewAppointmentParams } from "@/shared/types";
import { viewAppointmentsAction } from "@/actions/patient-module/viewAppointments";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { APP_URLS } from "@/shared/config/constants/urls";
import FullScreenLoader from "@/components/ui/Loader";

// Helper for time formatting (kept exactly as original)
function formatMinutesToTime(minutes: number): string {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    const period = hrs >= 12 ? "PM" : "AM";
    const displayHr = hrs % 12 || 12;
    return `${displayHr}:${String(mins).padStart(2, "0")} ${period}`;
}

// Helper to format YYYY-MM-DD -> DD/MM/YYYY for display
function toDisplayDate(isoDate: string) {
    if (!isoDate) return "";
    const [y, m, d] = isoDate.split("-");
    return `${d}/${m}/${y}`;
}

export default function ViewAppointmentsPage() {
    const { activeClinic } = useClinicStore();
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const [filterType, setFilterType] = useState<"today" | "all" | "range">("today");
    
    // We store the actual ISO date (YYYY-MM-DD) for the backend
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    
    // We store the display date (DD/MM/YYYY) for the user
    const [fromDisplay, setFromDisplay] = useState("");
    const [toDisplay, setToDisplay] = useState("");

    const [rangeError, setRangeError] = useState<string | null>(null);

    const [queryParams, setQueryParams] = useState<ViewAppointmentParams>({
        type: "today",
        page: 1,
        limit: 20,
    });

    const fromInputRef = useRef<HTMLInputElement>(null);
    const toInputRef = useRef<HTMLInputElement>(null);

    const { data: appointments, isLoading, isError, error } = useQuery({
        queryKey: ["clinic", "appointments", activeClinic?.clinicId, queryParams],
        queryFn: () => viewAppointmentsAction(activeClinic!.clinicId, queryParams),
        enabled: !!activeClinic?.clinicId,
        staleTime: 30 * 1000,
    });

    const handleTabChange = (type: "today" | "all" | "range") => {
        setFilterType(type);
        setRangeError(null);
        if (type === "today" || type === "all") {
            setQueryParams({ type, page: 1, limit: 20 });
        }
    };

    // --- DATE LOGIC (Custom Input + Calendar) ---
    const handleDateChange = (
        value: string,
        setIso: (v: string) => void,
        setDisplay: (v: string) => void
    ) => {
        // Allow only digits and slashes
        const cleaned = value.replace(/[^\d/]/g, "");
        
        // Auto-format: insert slashes after 2 and 4 digits
        let formatted = cleaned;
        const digits = cleaned.replace(/\//g, "");
        if (digits.length <= 2) {
            formatted = digits;
        } else if (digits.length <= 4) {
            formatted = `${digits.slice(0, 2)}/${digits.slice(2)}`;
        } else {
            formatted = `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
        }

        setDisplay(formatted);

        // If complete, parse to ISO (YYYY-MM-DD) for the backend
        const match = formatted.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (match) {
            const [, dd, mm, yyyy] = match;
            // Basic validation
            const day = Number(dd);
            const month = Number(mm);
            const year = Number(yyyy);
            const parsed = new Date(year, month - 1, day);
            
            if (
                parsed.getFullYear() === year &&
                parsed.getMonth() === month - 1 &&
                parsed.getDate() === day
            ) {
                setIso(`${yyyy}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
            } else {
                setIso(""); // Invalid calendar date
            }
        } else {
            setIso("");
        }
    };

    // Handle native calendar picker change
    const handleCalendarChange = (
        value: string, // This is always YYYY-MM-DD from native input
        setIso: (v: string) => void,
        setDisplay: (v: string) => void
    ) => {
        setIso(value);
        setDisplay(toDisplayDate(value));
    };

    const handleApplyRange = () => {
        if (!fromDate || !toDate) {
            setRangeError("Select both start and end dates.");
            return;
        }
        if (fromDate > toDate) {
            setRangeError("Start date must be before or equal to end date.");
            return;
        }
        setRangeError(null);
        setQueryParams({ type: "range", from: fromDate, to: toDate, page: 1, limit: 20 });
    };

    const handlePrevPage = () => {
        setQueryParams((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }));
    };

    const handleNextPage = () => {
        setQueryParams((prev) => ({ ...prev, page: prev.page + 1 }));
    };

    // Helper for Status Colors
    const getStatusStyle = (status: string) => {
        const s = status.toUpperCase();
        if (s.includes("CONFIRM") || s.includes("COMPLETE")) {
            return "bg-success-surface text-success ring-success-border";
        }
        if (s.includes("PENDING")) {
            return "bg-warning-surface text-warning ring-warning-border";
        }
        if (s.includes("CANCEL") || s.includes("FAILED")) {
            return "bg-danger-surface text-danger ring-danger-border";
        }
        return "bg-surface-inset text-foreground-secondary ring-border-control";
    };

    return (
        <div className="flex flex-col gap-6 max-w-6xl mx-auto w-full">
            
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
                        View{" "}
                        <span
                            className={`bg-clip-text text-transparent ${
                                "bg-gradient-to-r from-gradient-from to-gradient-to"
                            }`}
                        >
                            Appointments
                        </span>
                    </h1>
                    <p className={`text-sm mt-1 text-muted-foreground`}>
                        Clinic: <span className="font-semibold">{activeClinic?.clinicName || "..."}</span>
                    </p>
                </div>
            </div>

            {/* ===== Filter Bar ===== */}
            <div
                className={`p-4 sm:p-5 rounded-2xl border shadow-sm animate-fade-slide-up flex flex-col gap-5 ${
                    "bg-surface border-border"
                }`}
                style={{ animationDelay: "0.05s" }}
            >
                {/* Tabs */}
                <div className="flex flex-wrap gap-2">
                    {(["today", "all", "range"] as const).map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => handleTabChange(tab)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all duration-200
                            ${
                                filterType === tab
                                    ? isDark ? "bg-accent-selected text-accent-selected-foreground ring-1 ring-emerald-500/40 shadow-sm" : "bg-accent-selected text-accent-selected-foreground shadow-sm"
                                    : "bg-transparent text-muted-foreground hover:text-accent-hover hover:bg-accent-soft"
                            }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Range Inputs */}
                {filterType === "range" && (
                    <div className="flex flex-col sm:flex-row sm:items-end gap-4 pt-4 border-t border-dashed border-inherit">
                        {/* From Date */}
                        <div className="flex-1 max-w-xs w-full">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder=" "
                                    value={fromDisplay}
                                    onChange={(e) => handleDateChange(e.target.value, setFromDate, setFromDisplay)}
                                    className={`peer flex h-11 w-full rounded-lg border-2 bg-transparent px-3 pt-4 pb-1 text-sm transition-all duration-200
                                    focus:outline-none
                                    ${
                                        "border-border-control text-foreground placeholder:text-transparent focus:border-accent-medium focus:ring-2 focus:ring-accent-ring-soft"
                                    }`}
                                />
                                <label className={`absolute left-3 top-1 text-[10px] font-medium transition-all duration-200 pointer-events-none
                                    peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm
                                    peer-focus:top-1 peer-focus:translate-y-0 peer-focus:text-[10px]
                                    text-zinc-500 peer-focus:text-accent`}
                                >
                                    From (DD/MM/YYYY)
                                </label>
                                {/* Invisible native date input overlay for calendar */}
                                <input
                                    type="date"
                                    ref={fromInputRef}
                                    onChange={(e) => handleCalendarChange(e.target.value, setFromDate, setFromDisplay)}
                                    className="absolute top-0 right-0 w-8 h-full opacity-0 cursor-pointer"
                                    title="Pick a date"
                                />
                                <Calendar className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-foreground-placeholder`} />
                            </div>
                        </div>

                        {/* To Date */}
                        <div className="flex-1 max-w-xs w-full">
                            <div className="relative">
                                <input
                                    type="text"
                                    placeholder=" "
                                    value={toDisplay}
                                    onChange={(e) => handleDateChange(e.target.value, setToDate, setToDisplay)}
                                    className={`peer flex h-11 w-full rounded-lg border-2 bg-transparent px-3 pt-4 pb-1 text-sm transition-all duration-200
                                    focus:outline-none
                                    ${
                                        "border-border-control text-foreground placeholder:text-transparent focus:border-accent-medium focus:ring-2 focus:ring-accent-ring-soft"
                                    }`}
                                />
                                <label className={`absolute left-3 top-1 text-[10px] font-medium transition-all duration-200 pointer-events-none
                                    peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm
                                    peer-focus:top-1 peer-focus:translate-y-0 peer-focus:text-[10px]
                                    text-zinc-500 peer-focus:text-accent`}
                                >
                                    To (DD/MM/YYYY)
                                </label>
                                <input
                                    type="date"
                                    ref={toInputRef}
                                    onChange={(e) => handleCalendarChange(e.target.value, setToDate, setToDisplay)}
                                    className="absolute top-0 right-0 w-8 h-full opacity-0 cursor-pointer"
                                    title="Pick a date"
                                />
                                <Calendar className={`absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none text-foreground-placeholder`} />
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={handleApplyRange}
                            className={`inline-flex items-center justify-center h-11 px-6 rounded-lg text-sm font-semibold
                            transition-all duration-200 ease-out
                            hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                            ${
                                "bg-action text-action-foreground hover:bg-action-hover"
                            }`}
                        >
                            Apply
                        </button>
                    </div>
                )}
                {rangeError && (
                    <p className="text-xs font-medium text-red-500 flex items-center gap-1.5 animate-fade-slide-up">
                        <AlertCircle className="w-3.5 h-3.5" />
                        {rangeError}
                    </p>
                )}
            </div>

            {/* ===== Results ===== */}
            <div className="animate-fade-slide-up" style={{ animationDelay: "0.1s" }}>
                {isLoading ? (
                    <FullScreenLoader message="Loading appointments..." />
                ) : isError ? (
                    <div className={`p-6 rounded-2xl border text-center bg-danger-surface border-danger-border text-danger`}>
                        <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
                        <h3 className="font-semibold">Failed to load appointments</h3>
                        <p className="text-sm mt-1 opacity-90">
                            {error instanceof Error ? error.message : "Failed to load appointments"}
                        </p>
                    </div>
                ) : !appointments || appointments.length === 0 ? (
                    <div className={`max-w-lg mx-auto mt-4 p-8 rounded-2xl border text-center shadow-lg bg-surface border-border`}>
                        <CalendarDays className={`w-10 h-10 mx-auto mb-3 text-foreground-icon-muted`} />
                        <h3 className="text-lg font-semibold mb-1">No appointments found</h3>
                        <p className={`text-sm text-muted-foreground`}>
                            There are no appointments matching your current filters.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* DESKTOP TABLE */}
                        <div className={`hidden md:block overflow-hidden rounded-xl border border-border`}>
                            <table className="w-full text-left text-sm">
                                <thead className={`border-b border-border bg-surface-raised`}>
                                    <tr>
                                        <th className="p-4 font-semibold">ID</th>
                                        <th className="p-4 font-semibold">Patient</th>
                                        <th className="p-4 font-semibold">Doctor</th>
                                        <th className="p-4 font-semibold">Date</th>
                                        <th className="p-4 font-semibold">Time</th>
                                        <th className="p-4 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border-subtle">
                                    {appointments.map((apt) => (
                                        <tr key={apt.appointmentId} className={`transition-colors hover:bg-surface-hover`}>
                                            <td className={`p-4 font-mono text-xs text-foreground-tertiary`}>#{apt.appointmentId}</td>
                                            <td className={`p-4 font-medium text-foreground`}>{apt.patientName}</td>
                                            <td className={`p-4 text-foreground-secondary`}>{apt.doctorName}</td>
                                            <td className={`p-4 text-foreground-secondary`}>
                                                {new Date(apt.appointmentDate).toLocaleDateString("en-IN")}
                                            </td>
                                            <td className={`p-4 text-foreground-secondary`}>{formatMinutesToTime(apt.appointmentTime)}</td>
                                            <td className="p-4">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ring-1 ${getStatusStyle(apt.appointmentStatus)}`}>
                                                    {apt.appointmentStatus}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* MOBILE CARDS */}
                        <div className="flex flex-col gap-3 md:hidden">
                            {appointments.map((apt) => (
                                <div key={apt.appointmentId} className={`p-4 rounded-xl border shadow-sm flex flex-col gap-3 bg-surface border-border`}>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="font-semibold text-base">{apt.patientName}</h3>
                                            <p className={`text-xs font-mono text-zinc-500`}>ID: #{apt.appointmentId}</p>
                                        </div>
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ring-1 ${getStatusStyle(apt.appointmentStatus)}`}>
                                            {apt.appointmentStatus}
                                        </span>
                                    </div>
                                    
                                    <div className={`flex flex-col gap-1.5 text-sm border-t pt-3 border-border-subtle`}>
                                        <div className="flex items-center gap-2">
                                            <Stethoscope className={`w-4 h-4 shrink-0 text-accent-medium`} />
                                            <span className="text-foreground-secondary">{apt.doctorName}</span>
                                        </div>
                                        <div className={`flex items-center gap-2 text-muted-foreground`}>
                                            <CalendarDays className="w-4 h-4 shrink-0" />
                                            <span>{new Date(apt.appointmentDate).toLocaleDateString("en-IN")}</span>
                                        </div>
                                        <div className={`flex items-center gap-2 text-muted-foreground`}>
                                            <Clock className="w-4 h-4 shrink-0" />
                                            <span>{formatMinutesToTime(apt.appointmentTime)}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* ===== Pagination ===== */}
            <div className={`flex items-center justify-between border-t pt-4 border-border-subtle`}>
                <span className={`text-sm font-semibold px-4 py-1.5 rounded-lg ring-1 bg-surface-badge text-accent-hover ring-border`}>
                    Page {queryParams.page}
                </span>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={handlePrevPage}
                        disabled={queryParams.page === 1 || isLoading}
                        className={`inline-flex items-center gap-1 h-9 px-3 rounded-lg border text-sm font-medium transition-all
                        disabled:opacity-40 disabled:pointer-events-none
                        border-border-control text-foreground-secondary hover:border-border-hover-solid hover:bg-accent-soft`}
                    >
                        <ChevronLeft className="w-4 h-4" /> Prev
                    </button>
                    <button
                        type="button"
                        onClick={handleNextPage}
                        disabled={!appointments || appointments.length < queryParams.limit || isLoading}
                        className={`inline-flex items-center gap-1 h-9 px-3 rounded-lg border text-sm font-medium transition-all
                        disabled:opacity-40 disabled:pointer-events-none
                        border-border-control text-foreground-secondary hover:border-border-hover-solid hover:bg-accent-soft`}
                    >
                        Next <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}