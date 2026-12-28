"use client";

import { Calendar } from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { RefreshButton } from "@/components/re-usables/RefreshButton";

interface QueuePageHeaderProps {
    /** Current selected date (YYYY-MM-DD) */
    selectedDate: string;
    /** Called when the date input changes */
    onDateChange: (date: string) => void;
    /** Whether any query is currently fetching (spins the refresh icon) */
    isFetching: boolean;
    /** Called when the refresh button is clicked */
    onRefresh: () => void;
}

export function QueuePageHeader({
    selectedDate,
    onDateChange,
    isFetching,
    onRefresh,
}: QueuePageHeaderProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    return (
        <div
            className={`flex flex-col gap-4 pb-5 border-b animate-fade-slide-up ${
                isDark ? "border-emerald-500/10" : "border-amber-200/60"
            }`}
        >
            {/* ===== Top: Title + Subtitle ===== */}
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                    Patient{" "}
                    <span
                        className={`bg-clip-text text-transparent ${
                            isDark
                                ? "bg-gradient-to-r from-emerald-400 to-amber-300"
                                : "bg-gradient-to-r from-indigo-500 to-amber-500"
                        }`}
                    >
                        Queue
                    </span>
                </h1>
                <p
                    className={`text-xs sm:text-sm ${
                        isDark ? "text-zinc-400" : "text-zinc-600"
                    }`}
                >
                    Select a date to load clinic schedules and open a doctor&apos;s queue.
                </p>
            </div>

            {/* ===== Bottom row: Date + Refresh ===== */}
            <div className="flex flex-wrap items-end gap-3">
                {/* Date Input */}
                <div className="flex-1 min-w-[180px] max-w-xs">
                    <label
                        htmlFor="queue-date"
                        className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] mb-1.5 ${
                            isDark ? "text-zinc-400" : "text-zinc-500"
                        }`}
                    >
                        <Calendar
                            className={`h-3.5 w-3.5 ${
                                isDark ? "text-emerald-400" : "text-indigo-500"
                            }`}
                        />
                        Date
                    </label>
                    <input
                        id="queue-date"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => onDateChange(e.target.value)}
                        className={`w-full h-10 rounded-lg border-2 bg-transparent px-3 text-sm transition-all duration-200
                        focus:outline-none
                        ${
                            isDark
                                ? `border-zinc-700 text-white
                                   hover:border-zinc-500
                                   focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30
                                   [color-scheme:dark]`
                                : `border-zinc-300 text-black
                                   hover:border-amber-400
                                   focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30`
                        }`}
                    />
                </div>

                {/* Refresh Button */}
                <RefreshButton
                    isFetching={isFetching}
                    onClick={onRefresh}
                />
            </div>
        </div>
    );
}