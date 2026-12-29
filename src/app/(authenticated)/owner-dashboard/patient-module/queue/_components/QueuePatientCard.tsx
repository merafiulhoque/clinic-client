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
    /** Called when the "Collect Fee" button is clicked. Optional — button stays rendered but inert if not passed */
    onCollectFee?: (patient: PatientQueueItem) => void;
}

export function QueuePatientCard({
    patient,
    index,
    searchQuery = "",
    animationDelay = 0,
    isDimmed = false,
    showActionButton = false,
    onCollectFee,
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
                isDark
                    ? "bg-zinc-900/60 border-emerald-500/20 hover:border-emerald-400/50 shadow-emerald-500/5"
                    : "bg-white border-amber-200 hover:border-indigo-400/50 shadow-indigo-500/5"
            }`}
        >
            {/* ===== Top row: index + name + status pill ===== */}
            <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <span
                        className={`shrink-0 inline-flex items-center justify-center h-7 min-w-7 px-1.5 rounded-md font-mono text-[11px] font-bold ring-1 ${
                            isDark
                                ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30"
                                : "bg-indigo-50 text-indigo-600 ring-indigo-200"
                        }`}
                    >
                        {index}
                    </span>

                    <div className="min-w-0 flex-1">
                        <h3
                            className={`text-base font-semibold leading-tight break-words ${
                                isDark ? "text-white" : "text-black"
                            }`}
                        >
                            {highlight(patient.patientName, searchQuery, isDark)}
                        </h3>
                        <span
                            className={`inline-block mt-1 font-mono text-[10px] px-1.5 py-0.5 rounded ring-1 ${
                                isDark
                                    ? "bg-zinc-800/80 text-zinc-400 ring-zinc-700"
                                    : "bg-amber-50 text-zinc-600 ring-amber-200"
                            }`}
                        >
                            #{patient.id}
                        </span>
                    </div>
                </div>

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

            {/* ===== Bottom rows ===== */}
            <div className="space-y-2">
                <div className="flex items-center gap-2">
                    <Phone
                        className={`w-3.5 h-3.5 shrink-0 ${
                            isDark ? "text-emerald-400" : "text-indigo-500"
                        }`}
                    />
                    <span
                        className={`text-sm font-mono break-all ${
                            isDark ? "text-zinc-200" : "text-zinc-800"
                        }`}
                    >
                        {highlight(patient.patientPhone, searchQuery, isDark)}
                    </span>
                </div>

                <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5">
                        <Clock
                            className={`w-3.5 h-3.5 shrink-0 ${
                                isDark ? "text-emerald-400" : "text-indigo-500"
                            }`}
                        />
                        <span
                            className={`text-xs font-medium ${
                                isDark ? "text-zinc-300" : "text-zinc-700"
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

            {/* ===== Action button ===== */}
            {showActionButton && (
                <div
                    className={`mt-3 pt-3 border-t ${
                        isDark ? "border-emerald-500/10" : "border-amber-200/60"
                    }`}
                >
                    <button
                        type="button"
                        onClick={
                            onCollectFee ? () => onCollectFee(patient) : undefined
                        }
                        disabled={!onCollectFee}
                        className={`w-full inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg text-xs font-semibold
                        transition-all duration-200 ease-out
                        hover:-translate-y-0.5 hover:shadow-md
                        active:translate-y-0 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        disabled:pointer-events-none disabled:opacity-50
                        ${
                            isDark
                                ? "bg-amber-400 text-black hover:bg-amber-300 focus-visible:ring-amber-400 focus-visible:ring-offset-black"
                                : "bg-indigo-600 text-white hover:bg-indigo-500 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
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