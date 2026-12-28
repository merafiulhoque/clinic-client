"use client";

import { ChevronDown, Stethoscope } from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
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
 * Example: "John Doe · Cardiology — 9:00 AM–5:00 PM"
 * Falls back gracefully if specialization is null.
 */
function formatScheduleLabel(schedule: DoctorScheduleItem): string {
    const name = `${schedule.doctorInfo.name}`;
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
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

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
                className={`flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] ${
                    isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
            >
                <Stethoscope
                    className={`h-3.5 w-3.5 ${
                        isDark ? "text-emerald-400" : "text-indigo-500"
                    }`}
                />
                Select Doctor Schedule
            </label>

            <div className="relative">
                <select
                    id="schedule-select"
                    value={selectValue}
                    onChange={handleChange}
                    disabled={disabled || !hasSchedules}
                    className={`peer flex h-12 w-full appearance-none rounded-lg border-2 bg-transparent px-3 pr-10 pt-1 text-sm transition-all duration-200
                    focus:outline-none disabled:cursor-not-allowed disabled:opacity-50
                    ${
                        isDark
                            ? `border-zinc-700 text-white
                               hover:border-zinc-500
                               focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30`
                            : `border-zinc-300 text-black
                               hover:border-amber-400
                               focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30`
                    }`}
                >
                    <option
                        value=""
                        className={isDark ? "bg-zinc-900 text-white" : "bg-white text-black"}
                    >
                        {hasSchedules
                            ? "-- Select a Doctor --"
                            : "No schedules available for this date"}
                    </option>

                    {schedules.map((schedule) => (
                        <option
                            key={schedule.doctorScheduleId}
                            value={schedule.doctorScheduleId}
                            className={isDark ? "bg-zinc-900 text-white" : "bg-white text-black"}
                        >
                            {formatScheduleLabel(schedule)}
                        </option>
                    ))}
                </select>

                {/* Custom chevron */}
                <ChevronDown
                    className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 ${
                        isDark ? "text-zinc-400" : "text-zinc-500"
                    }`}
                />
            </div>
        </div>
    );
}