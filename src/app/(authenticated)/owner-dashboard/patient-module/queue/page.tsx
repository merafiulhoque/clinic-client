"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowLeft, Calendar, Users } from "lucide-react";

import {
    getOwnerSchedulesAction,
    getPatientQueueAction,
} from "@/actions/patient-module/queue";
import { DoctorScheduleItem, PatientQueueItem } from "@/shared/types";
import { BookingPaymentStatus } from "@/shared/types";
import { useClinicStore } from "@/shared/state-management/stores/clinic-store";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { APP_URLS } from "@/shared/config/constants/urls";
import { EmptyState } from "@/components/re-usables/EmptyState";
import { QueuePageHeader } from "./_components/QueuePageHeader";
import { ScheduleSelect } from "./_components/ScheduleSelect";
import { QueueView } from "./_components/QueueView";
import { TabToggle, TabToggleItem } from "./_components/TabToggle";
import { CollectFeeModal } from "./_components/CollectFeeModal";

type ActiveTab = "appointments" | "queue" | "all";

const getTodayDateString = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export default function PatientQueuePage() {
    const { activeClinic } = useClinicStore();
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const clinicId = activeClinic?.clinicId ?? null;

    const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString);
    const [selectedSchedule, setSelectedSchedule] = useState<{
        schedule: DoctorScheduleItem;
        date: string;
    } | null>(null);
    const [activeTab, setActiveTab] = useState<ActiveTab>("appointments");

    // Collect fee modal state — holds the patient to collect from
    const [collectFeePatient, setCollectFeePatient] =
        useState<PatientQueueItem | null>(null);

    // 1. Fetch schedules for activeClinic.id + selectedDate
    const schedulesQuery = useQuery({
        queryKey: ["owner-schedules", clinicId, selectedDate],
        queryFn: () => getOwnerSchedulesAction(clinicId!, selectedDate),
        enabled: clinicId !== null && Boolean(selectedDate),
    });

    // 2. Fetch ALL appointments for selected doctorScheduleId + date
    //    (no polling — manual refresh only, per rate-limit decision)
    const appointmentsQuery = useQuery<PatientQueueItem[]>({
        queryKey: [
            "schedule-appointments",
            selectedSchedule?.schedule.doctorScheduleId,
            selectedSchedule?.date,
        ],
        queryFn: () =>
            getPatientQueueAction(
                selectedSchedule!.schedule.doctorScheduleId,
                selectedSchedule!.date
            ),
        enabled: selectedSchedule !== null,
    });

    const handleDateChange = (nextDate: string) => {
        setSelectedDate(nextDate);
        setSelectedSchedule(null);
        setActiveTab("appointments");
    };

    const handleScheduleSelect = (schedule: DoctorScheduleItem) => {
        setSelectedSchedule({ schedule, date: selectedDate });
        setActiveTab("appointments");
    };

    const handleRefresh = () => {
        if (selectedSchedule) {
            appointmentsQuery.refetch();
        } else {
            schedulesQuery.refetch();
        }
    };

    const handleCollectFee = (patient: PatientQueueItem) => {
        setCollectFeePatient(patient);
    };

    const isFetchingAny =
        schedulesQuery.isFetching || appointmentsQuery.isFetching;

    // ===== Bucket split (frontend) =====
    const allAppointments = appointmentsQuery.data ?? [];
    const appointmentsBucket = allAppointments.filter(
        (a) =>
            !a.isInQueue &&
            a.bookingPaymentStatus !== BookingPaymentStatus.PAID
    );
    const queueBucket = allAppointments.filter((a) => a.isInQueue);
    const allBucket = allAppointments;

    const bucketForTab: PatientQueueItem[] =
        activeTab === "appointments"
            ? appointmentsBucket
            : activeTab === "queue"
            ? queueBucket
            : allBucket;

    // ===== Tab config (with counts) =====
    const tabs: TabToggleItem[] = [
        {
            key: "appointments",
            label: "Appointments",
            count: appointmentsBucket.length,
        },
        { key: "queue", label: "Queue", count: queueBucket.length },
        { key: "all", label: "All", count: allBucket.length },
    ];

    // ===== No active clinic guard =====
    if (!clinicId) {
        return (
            <div className="mx-auto max-w-5xl">
                <EmptyState
                    variant="error"
                    title="No active clinic"
                    message="Please select an active clinic to view schedules and patient queues."
                />
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6">

            {/* ===== Back to Patient Module ===== */}
            <div className="animate-fade-slide-up">
                <Link
                    href={`${APP_URLS.OWNER_DASHBOARD}/patient-module`}
                    className={`group inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                    transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    ${
                        isDark
                            ? "border-zinc-700 bg-zinc-900/50 text-zinc-400 hover:border-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                            : "border-zinc-300 bg-white text-zinc-600 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
                    }`}
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Patient Module
                </Link>
            </div>

            {/* ===== Page Header ===== */}
            <QueuePageHeader
                selectedDate={selectedDate}
                onDateChange={handleDateChange}
                isFetching={isFetchingAny}
                onRefresh={handleRefresh}
            />

            {/* ===== Schedule Selector ===== */}
            {schedulesQuery.isLoading ? (
                <div
                    className={`rounded-xl border p-4 ${
                        isDark
                            ? "bg-zinc-900/40 border-emerald-500/20"
                            : "bg-amber-50/40 border-amber-200"
                    }`}
                >
                    <div
                        className={`h-10 w-full rounded-lg animate-pulse ${
                            isDark ? "bg-zinc-800" : "bg-zinc-200"
                        }`}
                    />
                </div>
            ) : schedulesQuery.isError ? (
                <EmptyState
                    variant="error"
                    compact
                    title="Failed to load schedules"
                    message={
                        schedulesQuery.error instanceof Error
                            ? schedulesQuery.error.message
                            : "Please try again."
                    }
                />
            ) : !schedulesQuery.data || schedulesQuery.data.length === 0 ? (
                <EmptyState
                    compact
                    icon={<Calendar />}
                    title={`No schedules for ${selectedDate}`}
                    message="Try a different date or refresh the list."
                />
            ) : (
                <div
                    className="animate-fade-slide-up"
                    style={{ animationDelay: "0.05s" }}
                >
                    <ScheduleSelect
                        schedules={schedulesQuery.data}
                        selectedScheduleId={
                            selectedSchedule?.schedule.doctorScheduleId ?? null
                        }
                        onSelect={handleScheduleSelect}
                    />
                </div>
            )}

            {/* ===== Tabs + Queue View (or Prompt) ===== */}
            {selectedSchedule ? (
                <>
                    <div
                        className="animate-fade-slide-up"
                        style={{ animationDelay: "0.1s" }}
                    >
                        <TabToggle
                            tabs={tabs}
                            activeTab={activeTab}
                            onTabChange={(tab) => setActiveTab(tab as ActiveTab)}
                        />
                    </div>

                    <QueueView
                        key={`${selectedSchedule.schedule.doctorScheduleId}-${selectedSchedule.date}-${activeTab}`}
                        selectedSchedule={selectedSchedule}
                        queue={bucketForTab}
                        isLoading={appointmentsQuery.isLoading}
                        isError={appointmentsQuery.isError}
                        errorMessage={
                            appointmentsQuery.error instanceof Error
                                ? appointmentsQuery.error.message
                                : undefined
                        }
                        onBack={() => setSelectedSchedule(null)}
                        viewMode={activeTab}
                        onCollectFee={handleCollectFee}
                    />
                </>
            ) : (
                schedulesQuery.data &&
                schedulesQuery.data.length > 0 && (
                    <EmptyState
                        compact
                        icon={<Users />}
                        title="Pick a doctor to view the queue"
                        message="Select a schedule from the dropdown above to see that doctor's patient queue."
                    />
                )
            )}

            {/* ===== Collect Fee Modal ===== */}
            {collectFeePatient && selectedSchedule && (
                <CollectFeeModal
                    key={collectFeePatient.id}
                    appointmentId={collectFeePatient.id}
                    patientName={collectFeePatient.patientName}
                    doctorName={selectedSchedule.schedule.doctorInfo.name}
                    scheduleId={selectedSchedule.schedule.doctorScheduleId}
                    date={selectedSchedule.date}
                    onClose={() => setCollectFeePatient(null)}
                />
            )}
        </div>
    );
}