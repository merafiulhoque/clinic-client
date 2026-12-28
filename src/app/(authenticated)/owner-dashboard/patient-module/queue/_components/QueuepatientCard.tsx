"use client";

import { Clock, Phone, Wallet } from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { PatientQueueItem } from "@/shared/types";
import { minutesToTime } from "@/shared/utils/formatTime";
import { StatusPill } from "@/components/re-usables/StatusPill";
import { highlight } from "./highlight";

interface QueuePatientCardProps {
    patient: PatientQueueItem;
    /** 1-based position in the queue */
    index: number;
    /** Current search query — for highlighting. Empty/undefined = no highlight */
    searchQuery?: string;
    /** Animation stagger delay in ms — pass `index * 40` from parent */
    animationDelay?: number;
    /** Whether this card matches the current search — non-matches are dimmed */
    isDimmed?: boolean;
    /** When true, renders a "Collect Fee" button at the bottom of the card */
    showActionButton?: boolean;
}

export function QueuePatientCard({
    patient,
    index,
    searchQuery = "",
    animationDelay = 0,
    isDimmed = false,
    showActionButton = false,
}: QueuePatientCardProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    return (
        <div
            style={{ animationDelay: `${animationDelay}ms` }}
            className={`rounded-xl border p-4 shadow-sm
            transition-all duration-200 ease-out
            hover:-translate-y-0.5 hover:shadow-md
            animate-fade-slide-up
            ${isDimmed ? "opacity-40" : "opacity-100"}
            ${
                "bg-surface border-border hover:border-border-hover-soft shadow-card"
            }`}
        >
            {/* ===== Top row: index + name + status pill ===== */}
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    {/* Queue index */}
                    <span
                        className={`shrink-0 inline-flex items-center justify-center h-7 min-w-7 px-1.5 rounded-md font-mono text-[11px] font-bold ring-1 ${
                            "bg-accent-soft text-accent-hover ring-accent-border"
                        }`}
                    >
                        {index}
                    </span>

                    {/* Patient name */}
                    <div className="min-w-0 flex-1">
                        <h3
                            className={`text-base font-semibold leading-tight break-words ${
                                "text-foreground"
                            }`}
                        >
                            {highlight(patient.patientName, searchQuery, isDark)}
                        </h3>
                        <span
                            className={`inline-block mt-1 font-mono text-[10px] px-1.5 py-0.5 rounded ring-1 ${
                                "bg-surface-label text-muted-foreground ring-muted-border"
                            }`}
                        >
                            #{patient.id}
                        </span>
                    </div>
                </div>

                {/* Status pill */}
                <div className="shrink-0">
                    <StatusPill kind="appointment" status={patient.status} />
                </div>
            </div>

            {/* ===== Divider ===== */}
            <div
                className={`h-px my-3 ${
                    isDark ? "bg-emerald-500/10" : "bg-amber-200/60"
                }`}
            />

            {/* ===== Bottom rows: phone + slot time + payment ===== */}
            <div className="space-y-2">
                {/* Phone */}
                <div className="flex items-center gap-2">
                    <Phone
                        className={`w-3.5 h-3.5 shrink-0 ${
                            "text-accent-medium"
                        }`}
                    />
                    <span
                        className={`text-sm font-mono break-all ${
                            "text-foreground-strong"
                        }`}
                    >
                        {highlight(patient.patientPhone, searchQuery, isDark)}
                    </span>
                </div>

                {/* Slot time + payment pill row */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                        <Clock
                            className={`w-3.5 h-3.5 shrink-0 ${
                                "text-accent-medium"
                            }`}
                        />
                        <span
                            className={`text-xs font-medium ${
                                "text-foreground-secondary"
                            }`}
                        >
                            {minutesToTime(patient.startTime)}
                        </span>
                    </div>

                    <StatusPill
                        kind="payment"
                        status={patient.bookingPaymentStatus}
                    />
                </div>
            </div>

            {/* ===== Action button (Collect Fee) ===== */}
            {showActionButton && (
                <div
                    className={`mt-3 pt-3 border-t ${
                        "border-border-subtle"
                    }`}
                >
                    <button
                        type="button"
                        className={`w-full inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg text-xs font-semibold
                        transition-all duration-200 ease-out
                        hover:-translate-y-0.5 hover:shadow-md
                        active:translate-y-0 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-focus-offset"
                        }`}
                    >
                        <Wallet className="h-3.5 w-3.5" />
                        Collect Fee
                    </button>
                </div>
            )}
        </div>
    );
}