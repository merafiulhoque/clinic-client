"use client";

import { Calendar } from "lucide-react";
import { RefreshButton } from "@/components/re-usables/RefreshButton";

interface QueuePageHeaderProps {
    selectedDate: string;
    onDateChange: (date: string) => void;
    isFetching: boolean;
    onRefresh: () => void;
}

export function QueuePageHeader({
    selectedDate,
    onDateChange,
    isFetching,
    onRefresh,
}: QueuePageHeaderProps) {
    return (
        <div className="flex flex-col gap-4 pb-5 border-b animate-fade-slide-up border-border-subtle">
            {/* ===== Top: Title + Subtitle ===== */}
            <div className="flex flex-col gap-1">
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                    Patient{" "}
                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-gradient-from to-gradient-to">
                        Queue
                    </span>
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground">
                    Select a date to load clinic schedules and open a doctor&apos;s queue.
                </p>
            </div>

            {/* ===== Bottom row: Date + Refresh ===== */}
            <div className="flex flex-wrap items-end gap-3">
                {/* Date Input */}
                <div className="flex-1 min-w-[180px] max-w-xs">
                    <label
                        htmlFor="queue-date"
                        className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] mb-1.5 text-foreground-tertiary"
                    >
                        <Calendar className="h-3.5 w-3.5 text-accent-medium" />
                        Date
                    </label>
                    <input
                        id="queue-date"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => onDateChange(e.target.value)}
                        className="w-full h-10 rounded-lg border-2 bg-transparent px-3 text-sm transition-all duration-200
                        focus:outline-none
                        border-border-control text-foreground
                        hover:border-border-hover-solid
                        focus:border-focus-ring focus:ring-2 focus:ring-accent-ring-soft
                        [color-scheme:dark]"
                    />
                </div>

                {/* Refresh Button */}
                <RefreshButton isFetching={isFetching} onClick={onRefresh} />
            </div>
        </div>
    );
}