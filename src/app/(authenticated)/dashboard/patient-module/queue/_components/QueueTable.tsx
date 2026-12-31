"use client";

import { Clock, Phone, Wallet } from "lucide-react";
import { PatientQueueItem } from "@/shared/types";
import { minutesToTime } from "@/shared/utils/formatTime";
import { StatusPill } from "@/components/re-usables/StatusPill";
import { highlight } from "./highlight";

interface QueueTableProps {
    patients: PatientQueueItem[];
    searchQuery?: string;
    matchingIds?: Set<number>;
    showActionColumn?: boolean;
    onCollectFee?: (patient: PatientQueueItem) => void;
}

export function QueueTable({
    patients,
    searchQuery = "",
    matchingIds,
    showActionColumn = false,
    onCollectFee,
}: QueueTableProps) {
    const isSearching = searchQuery.trim().length > 0;
    const isDimmed = (id: number) =>
        isSearching && matchingIds ? !matchingIds.has(id) : false;

    return (
        <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-sm border-collapse">
                <thead className="border-b border-border bg-surface-raised">
                    <tr>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider w-12 text-foreground-tertiary">
                            #
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-foreground-tertiary">
                            Appt ID
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-foreground-tertiary">
                            Patient
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-foreground-tertiary">
                            Phone
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-foreground-tertiary">
                            Slot Time
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-foreground-tertiary">
                            Status
                        </th>
                        <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-foreground-tertiary">
                            Payment
                        </th>
                        {showActionColumn && (
                            <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-right text-foreground-tertiary">
                                Action
                            </th>
                        )}
                    </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                    {patients.map((patient, index) => {
                        const dimmed = isDimmed(patient.id);
                        return (
                            <tr
                                key={patient.id}
                                className={`transition-all duration-200 ${
                                    dimmed ? "opacity-40" : "opacity-100"
                                } hover:bg-accent-tint`}
                            >
                                <td className="px-4 py-3 font-mono text-xs text-foreground-tertiary">
                                    {index + 1}
                                </td>

                                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                                    #{patient.id}
                                </td>

                                <td className="px-4 py-3 font-semibold text-foreground">
                                    {highlight(patient.patientName, searchQuery)}
                                </td>

                                <td className="px-4 py-3 font-mono text-xs text-foreground-secondary">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Phone className="h-3.5 w-3.5 shrink-0 text-accent" />
                                        {highlight(patient.patientPhone, searchQuery)}
                                    </span>
                                </td>

                                <td className="px-4 py-3 text-xs font-medium whitespace-nowrap text-foreground-secondary">
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock className="h-3.5 w-3.5 shrink-0 text-accent" />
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
                                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-[11px] font-semibold
                                            transition-all duration-200 ease-out
                                            hover:-translate-y-0.5 hover:shadow-md
                                            active:translate-y-0 active:scale-[0.98]
                                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                                            disabled:pointer-events-none disabled:opacity-50
                                            bg-action text-action-foreground hover:bg-action-hover
                                            focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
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