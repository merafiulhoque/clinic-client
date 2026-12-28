"use client";

import { useMemo, useState } from "react";
import {
    AlertCircle,
    ArrowLeft,
    Clock,
    Search,
    Users,
    X,
} from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import {
    DoctorScheduleItem,
    PatientQueueItem,
} from "@/shared/types";
import { minutesToTime } from "@/shared/utils/formatTime";
import FullScreenLoader from "@/components/ui/Loader";
import { EmptyState } from "@/components/re-usables/EmptyState";
import { QueueTable } from "./QueueTable";
import { QueuePatientCard } from "./QueuepatientCard";

type QueueViewMode = "appointments" | "queue" | "all";

interface QueueViewProps {
    selectedSchedule: {
        schedule: DoctorScheduleItem;
        date: string;
    };
    queue: PatientQueueItem[] | undefined;
    isLoading: boolean;
    isError: boolean;
    errorMessage?: string;
    onBack: () => void;
    /** Controls label, empty-state text, and action column visibility */
    viewMode: QueueViewMode;
}

const VIEW_MODE_COPY: Record<
    QueueViewMode,
    {
        cardLabel: string;
        countLabel: string;
        emptyTitle: string;
        emptyMessage: string;
    }
> = {
    appointments: {
        cardLabel: "Showing Appointments",
        countLabel: "Appointments",
        emptyTitle: "No appointments need action",
        emptyMessage:
            "All patients for this schedule are already in the queue or fully paid.",
    },
    queue: {
        cardLabel: "Showing Patient Queue",
        countLabel: "Patients in Queue",
        emptyTitle: "No patients in queue",
        emptyMessage: "No patients currently in queue for this schedule.",
    },
    all: {
        cardLabel: "Showing All Appointments",
        countLabel: "All Appointments",
        emptyTitle: "No appointments found",
        emptyMessage: "No appointments found for this schedule on this date.",
    },
};

export function QueueView({
    selectedSchedule,
    queue,
    isLoading,
    isError,
    errorMessage,
    onBack,
    viewMode,
}: QueueViewProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const [searchQuery, setSearchQuery] = useState("");

    const copy = VIEW_MODE_COPY[viewMode];
    const showAction = viewMode === "appointments";

    // ===== Compute matching patient IDs (used for dimming) =====
    const matchingIds = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q || !queue) return new Set<number>();
        return new Set(
            queue
                .filter(
                    (p) =>
                        p.patientName.toLowerCase().includes(q) ||
                        p.patientPhone.toLowerCase().includes(q)
                )
                .map((p) => p.id)
        );
    }, [queue, searchQuery]);

    const isSearching = searchQuery.trim().length > 0;
    const noMatches =
        isSearching &&
        !!queue &&
        queue.length > 0 &&
        matchingIds.size === 0;

    const doctorName = selectedSchedule.schedule.doctorInfo.name;
    const specialization = selectedSchedule.schedule.doctorInfo.specialization;
    const startTime = minutesToTime(selectedSchedule.schedule.startTime);
    const endTime = minutesToTime(selectedSchedule.schedule.endTime);

    return (
        <div className="space-y-5">

            {/* ===== Selected Doctor Context Card ===== */}
            <div
                className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 animate-fade-slide-up ${
                    "bg-surface border-border"
                }`}
            >
                <div className="flex items-start gap-3 min-w-0">
                    <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ${
                            "bg-accent-soft ring-accent-border text-accent"
                        }`}
                    >
                        <Users className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                        <p
                            className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
                                "text-foreground-tertiary"
                            }`}
                        >
                            {copy.cardLabel}
                        </p>
                        <h2 className="text-base sm:text-lg font-bold tracking-tight mt-0.5 break-words">
                            {doctorName}
                            {specialization ? (
                                <span
                                    className={`ml-2 text-xs font-medium ${
                                        "text-muted-foreground"
                                    }`}
                                >
                                    {specialization}
                                </span>
                            ) : null}
                        </h2>
                        <p
                            className={`text-xs mt-1 flex flex-wrap items-center gap-2 ${
                                "text-muted-foreground"
                            }`}
                        >
                            <span className="font-semibold">
                                {selectedSchedule.date}
                            </span>
                            <span className="opacity-60">•</span>
                            <span className="inline-flex items-center gap-1.5">
                                <Clock className="h-3 w-3 shrink-0" />
                                {startTime} – {endTime}
                            </span>
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onBack}
                    className={`group inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border
                    transition-all duration-200 active:scale-[0.98] shrink-0
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    ${
                        "border-border-control text-foreground-secondary hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                    }`}
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Schedules
                </button>
            </div>

            {/* ===== Search Bar (only shown when queue has data) ===== */}
            {!isLoading && !isError && queue && queue.length > 0 && (
                <div className="animate-fade-slide-up" style={{ animationDelay: "0.05s" }}>
                    <div className="relative">
                        <Search
                            className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none ${
                                "text-foreground-placeholder"
                            }`}
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search patient name or phone..."
                            className={`w-full h-11 rounded-lg border-2 bg-transparent pl-10 pr-10 text-sm transition-all duration-200
                            focus:outline-none
                            ${
                                isDark
                                    ? `border-zinc-700 text-white placeholder:text-zinc-500
                                       hover:border-zinc-500
                                       focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30`
                                    : `border-zinc-300 text-black placeholder:text-zinc-400
                                       hover:border-amber-400
                                       focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30`
                            }`}
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                aria-label="Clear search"
                                className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md transition-colors ${
                                    "text-foreground-tertiary hover:text-accent-hover hover:bg-accent-soft"
                                }`}
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                    {isSearching && (
                        <p
                            className={`mt-1.5 text-xs ${
                                "text-muted-foreground"
                            }`}
                        >
                            {matchingIds.size > 0
                                ? `${matchingIds.size} of ${queue.length} patients match "${searchQuery.trim()}"`
                                : `No patients match "${searchQuery.trim()}"`}
                        </p>
                    )}
                </div>
            )}

            {/* ===== Queue Content ===== */}
            <div className="animate-fade-slide-up" style={{ animationDelay: "0.1s" }}>
                {isLoading ? (
                    <FullScreenLoader message="Loading..." />
                ) : isError ? (
                    <EmptyState
                        variant="error"
                        icon={<AlertCircle />}
                        title="Failed to load data"
                        message={errorMessage || "Please try again."}
                    />
                ) : !queue || queue.length === 0 ? (
                    <EmptyState
                        icon={<Users />}
                        title={copy.emptyTitle}
                        message={`${copy.emptyMessage} (${selectedSchedule.date})`}
                    />
                ) : noMatches ? (
                    <EmptyState
                        compact
                        icon={<Search />}
                        title={`No patients match "${searchQuery.trim()}"`}
                        message="Try a different name or phone number."
                        action={
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border
                                transition-all duration-200 active:scale-[0.98]
                                ${
                                    "border-border-control text-foreground-secondary hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover"
                                }`}
                            >
                                <X className="w-3.5 h-3.5" />
                                Clear Search
                            </button>
                        }
                    />
                ) : (
                    <>
                        {/* Count header */}
                        <div className="flex items-center gap-2 mb-3">
                            <h3
                                className={`text-[11px] font-semibold uppercase tracking-[0.18em] flex items-center gap-1.5 ${
                                    "text-foreground-tertiary"
                                }`}
                            >
                                <Users
                                    className={`w-3.5 h-3.5 ${
                                        "text-accent-medium"
                                    }`}
                                />
                                {copy.countLabel}
                            </h3>
                            <span
                                className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                                    "border-border-control bg-surface-control text-muted-foreground"
                                }`}
                            >
                                {queue.length}
                            </span>
                        </div>

                        {/* Desktop table */}
                        <div className="hidden md:block">
                            <QueueTable
                                patients={queue}
                                searchQuery={searchQuery}
                                matchingIds={matchingIds}
                                showActionColumn={showAction}
                            />
                        </div>

                        {/* Mobile cards */}
                        <div className="md:hidden space-y-3">
                            {queue.map((patient, index) => (
                                <QueuePatientCard
                                    key={patient.id}
                                    patient={patient}
                                    index={index + 1}
                                    searchQuery={searchQuery}
                                    animationDelay={index * 40}
                                    isDimmed={
                                        isSearching && !matchingIds.has(patient.id)
                                    }
                                    showActionButton={showAction}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}