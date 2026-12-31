// src/app/(authenticated)/dashboard/patient-module/queue/_components/ScheduleSelect.tsx
"use client";

import { ChevronDown, Stethoscope } from "lucide-react";
import { DoctorScheduleItem } from "@/shared/types";
import { minutesToTime } from "@/shared/utils/formatTime";

interface ScheduleSelectProps {
    schedules: DoctorScheduleItem[];
    selectedScheduleId: number | null;
    onSelect: (schedule: DoctorScheduleItem) => void;
    disabled?: boolean;
}

/**
 * Formats a schedule into a single-line label for the dropdown.
 * Example: "Dr. John Doe · Cardiology — 9:00 AM–5:00 PM"
 * Falls back gracefully if specialization is null.
 */
function formatScheduleLabel(schedule: DoctorScheduleItem): string {
    const name = `Dr. ${schedule.doctorInfo.name}`;
    const specialization = schedule.doctorInfo.specialization?.trim();
    const timeRange = `${minutesToTime(schedule.startTime)}–${minutesToTime(
        schedule.endTime
    )}`;
    return specialization
        ? `${name} · ${specialization} — ${timeRange}`
        : `${name} — ${timeRange}`;
}

export function ScheduleSelect({
    schedules,
    selectedScheduleId,
    onSelect,
    disabled = false,
}: ScheduleSelectProps) {
    const hasSchedules = schedules.length > 0;
    const selectValue = selectedScheduleId ?? "";

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const id = Number(e.target.value);
        const schedule = schedules.find((s) => s.doctorScheduleId === id);
        if (schedule) onSelect(schedule);
    };

    return (
        <div className="space-y-2">
            <label
                htmlFor="schedule-select"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground-tertiary"
            >
                <Stethoscope className="h-3.5 w-3.5 text-accent" />
                Select Doctor Schedule
            </label>

            <div className="relative">
                <select
                    id="schedule-select"
                    value={selectValue}
                    onChange={handleChange}
                    disabled={disabled || !hasSchedules}
                    className="peer flex h-12 w-full appearance-none rounded-lg border-2 bg-transparent px-3 pr-10 pt-1 text-sm transition-all duration-200
                    focus:outline-none disabled:cursor-not-allowed disabled:opacity-50
                    border-border-control text-foreground
                    hover:border-border-hover-solid
                    focus:border-focus-ring focus:ring-2 focus:ring-accent-ring-soft"
                >
                    <option value="" className="bg-surface-solid text-foreground">
                        {hasSchedules
                            ? "-- Select a Doctor --"
                            : "No schedules available for this date"}
                    </option>

                    {schedules.map((schedule) => (
                        <option
                            key={schedule.doctorScheduleId}
                            value={schedule.doctorScheduleId}
                            className="bg-surface-solid text-foreground"
                        >
                            {formatScheduleLabel(schedule)}
                        </option>
                    ))}
                </select>

                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            </div>
        </div>
    );
}