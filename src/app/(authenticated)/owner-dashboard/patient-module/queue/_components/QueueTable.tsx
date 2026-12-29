"use client";

import { Clock, Phone, Wallet } from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { PatientQueueItem } from "@/shared/types";
import { minutesToTime } from "@/shared/utils/formatTime";
import { StatusPill } from "@/components/re-usables/StatusPill";
import { highlight } from "./highlight";

interface QueueTableProps {
    patients: PatientQueueItem[];
    /** Current search query — for highlighting. Empty/undefined = no highlight */
    searchQuery?: string;
    /** Set of patient IDs that match the current search — non-matches are dimmed */
    matchingIds?: Set<number>;
    /** When true, renders an "Action" column with a "Collect Fee" button per row */
    showActionColumn?: boolean;
    /** Called when the "Collect Fee" button is clicked. Optional — button stays rendered but inert if not passed */
    onCollectFee?: (patient: PatientQueueItem) => void;
}

export function QueueTable({
    patients,
    searchQuery = "",
    matchingIds,
    showActionColumn = false,
    onCollectFee,
}: QueueTableProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const isSearching = searchQuery.trim().length > 0;
    const isDimmed = (id: number) =>
        isSearching && matchingIds ? !matchingIds.has(id) : false;

    return (
        <div
            className={`overflow-x-auto rounded-xl border ${
                isDark ? "border-emerald-500/20" : "border-amber-200"
            }`}
        >
            <table className="w-full text-left text-sm border-collapse">
                <thead
                    className={`border-b ${
                        isDark
                            ? "border-emerald-500/20 bg-zinc-900/80"
                            : "border-amber-200 bg-amber-50/50"
                    }`}
                >
                    <tr>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider w-12">
                            #
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider">
                            Appt ID
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider">
                            Patient
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider">
                            Phone
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider">
                            Slot Time
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider">
                            Status
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider">
                            Payment
                        </th>
                        {showActionColumn && (
                            <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-right">
                                Action
                            </th>
                        )}
                    </tr>
                </thead>
                <tbody
                    className={
                        isDark
                            ? "divide-y divide-emerald-500/10"
                            : "divide-y divide-amber-200/60"
                    }
                >
                    {patients.map((patient, index) => {
                        const dimmed = isDimmed(patient.id);
                        return (
                            <tr
                                key={patient.id}
                                className={`transition-all duration-200 ${
                                    dimmed ? "opacity-40" : "opacity-100"
                                } ${
                                    isDark
                                        ? "hover:bg-emerald-500/5"
                                        : "hover:bg-indigo-50/40"
                                }`}
                            >
                                <td
                                    className={`px-4 py-3 font-mono text-xs ${
                                        isDark ? "text-zinc-500" : "text-zinc-500"
                                    }`}
                                >
                                    {index + 1}
                                </td>

                                <td
                                    className={`px-4 py-3 font-mono text-xs ${
                                        isDark ? "text-zinc-400" : "text-zinc-600"
                                    }`}
                                >
                                    #{patient.id}
                                </td>

                                <td
                                    className={`px-4 py-3 font-semibold ${
                                        isDark ? "text-white" : "text-black"
                                    }`}
                                >
                                    {highlight(patient.patientName, searchQuery, isDark)}
                                </td>

                                <td
                                    className={`px-4 py-3 font-mono text-xs ${
                                        isDark ? "text-zinc-200" : "text-zinc-800"
                                    }`}
                                >
                                    <span className="inline-flex items-center gap-1.5">
                                        <Phone
                                            className={`h-3.5 w-3.5 shrink-0 ${
                                                isDark
                                                    ? "text-emerald-400"
                                                    : "text-indigo-500"
                                            }`}
                                        />
                                        {highlight(patient.patientPhone, searchQuery, isDark)}
                                    </span>
                                </td>

                                <td
                                    className={`px-4 py-3 text-xs font-medium whitespace-nowrap ${
                                        isDark ? "text-zinc-300" : "text-zinc-700"
                                    }`}
                                >
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock
                                            className={`h-3.5 w-3.5 shrink-0 ${
                                                isDark
                                                    ? "text-emerald-400"
                                                    : "text-indigo-500"
                                            }`}
                                        />
                                        {minutesToTime(patient.startTime)}
                                    </span>
                                </td>

                                <td className="px-4 py-3">
                                    <StatusPill
                                        kind="appointment"
                                        status={patient.status}
                                    />
                                </td>

                                <td className="px-4 py-3">
                                    <StatusPill
                                        kind="payment"
                                        status={patient.bookingPaymentStatus}
                                    />
                                </td>

                                {showActionColumn && (
                                    <td className="px-4 py-3 text-right">
                                        <button
                                            type="button"
                                            onClick={
                                                onCollectFee
                                                    ? () => onCollectFee(patient)
                                                    : undefined
                                            }
                                            disabled={!onCollectFee}
                                            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[11px] font-semibold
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
                                            <Wallet className="h-3 w-3" />
                                            Collect Fee
                                        </button>
                                    </td>
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}