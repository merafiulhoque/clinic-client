"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    X,
    Wallet,
    CreditCard,
    Banknote,
    AlertCircle,
    Loader2,
    CheckCircle2,
    User,
    Stethoscope,
} from "lucide-react";

import {
    BookingPaymentStatus,
    PaymentMode,
    PaymentType,
} from "@/shared/types";
import { showToast } from "@/shared/state-management/stores/toast-store";
import {
    getCollectableAmountAction,
    collectAmountAction,
} from "@/actions/patient-module/collectAmountAction";

interface CollectFeeModalProps {
    appointmentId: number;
    patientName: string;
    doctorName: string;
    scheduleId: number;
    date: string;
    onClose: () => void;
}

export function CollectFeeModal({
    appointmentId,
    patientName,
    doctorName,
    scheduleId,
    date,
    onClose,
}: CollectFeeModalProps) {
    const queryClient = useQueryClient();
    const [paymentMode, setPaymentMode] = useState<PaymentMode>(PaymentMode.CASH);

    const amountQuery = useQuery({
        queryKey: ["collectable-amount", appointmentId],
        queryFn: () => getCollectableAmountAction(appointmentId),
    });

    const collectMutation = useMutation({
        mutationFn: (payload: {
            amount: number;
            appointmentId: number;
            paymentMode: PaymentMode;
            paymentType: PaymentType;
        }) => collectAmountAction(payload),
        onSuccess: (message) => {
            showToast({
                text: message || "Amount collected successfully",
                bgColor: "bg-emerald-600",
            });
            queryClient.invalidateQueries({
                queryKey: ["schedule-appointments", scheduleId, date],
            });
            onClose();
        },
        onError: (err: Error) => {
            showToast({
                text: err.message || "Failed to collect amount",
                bgColor: "bg-red-600",
            });
        },
    });

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !collectMutation.isPending) onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget && !collectMutation.isPending) {
            onClose();
        }
    };

    const amountData = amountQuery.data;
    const isUnpaid =
        amountData?.bookingPaymentStatus === BookingPaymentStatus.UNPAID;
    const isPartial =
        amountData?.bookingPaymentStatus === BookingPaymentStatus.PARTIAL;

    const amountToCollect = amountData
        ? isUnpaid
            ? amountData.registrationFees + amountData.doctorFees
            : amountData.doctorFees
        : 0;

    const handleCollect = () => {
        if (!amountData) return;
        collectMutation.mutate({
            amount: amountToCollect,
            appointmentId,
            paymentMode,
            paymentType: PaymentType.DOCTOR_CUM_REGISTRATION_FEE,
        });
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="collect-fee-modal-title"
        >
            <div className="relative w-full max-w-md rounded-2xl border shadow-2xl p-6 sm:p-7 animate-fade-slide-up transition-colors duration-300 bg-surface-solid border-border text-foreground shadow-card-hover">
                {/* ===== Header ===== */}
                <div className="flex items-start justify-between gap-3 border-b pb-4 mb-5 border-border-subtle">
                    <div className="flex items-start gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 bg-accent-soft ring-accent-ring text-accent">
                            <Wallet className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <h2 id="collect-fee-modal-title" className="text-lg font-bold tracking-tight text-foreground">
                                Collect Fee
                            </h2>
                            <p className="text-xs mt-0.5 truncate text-muted-foreground">
                                Collect payment from the patient
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={collectMutation.isPending}
                        aria-label="Close modal"
                        className="p-2 rounded-lg transition-colors shrink-0 disabled:opacity-50 text-muted-foreground hover:text-accent-hover hover:bg-accent-soft"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* ===== Patient / Doctor context ===== */}
                <div className="rounded-xl border p-3 mb-5 space-y-1.5 bg-surface-soft border-border-subtle">
                    <div className="flex items-center gap-2 min-w-0">
                        <User className="w-3.5 h-3.5 shrink-0 text-accent" />
                        <span className="text-sm font-semibold truncate text-foreground">
                            {patientName}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 min-w-0">
                        <Stethoscope className="w-3.5 h-3.5 shrink-0 text-accent" />
                        <span className="text-xs truncate text-muted-foreground">
                            {doctorName}
                        </span>
                    </div>
                </div>

                {/* ===== Content: amount query states ===== */}
                {amountQuery.isLoading ? (
                    <div className="flex flex-col items-center justify-center py-8 gap-3 text-muted-foreground">
                        <Loader2 className="w-6 h-6 animate-spin" />
                        <p className="text-sm">Loading collectable amount...</p>
                    </div>
                ) : amountQuery.isError ? (
                    <div className="p-4 rounded-xl border text-center bg-danger-surface border-danger-border text-danger">
                        <AlertCircle className="w-6 h-6 mx-auto mb-2 opacity-80" />
                        <p className="text-sm font-medium">
                            {amountQuery.error instanceof Error
                                ? amountQuery.error.message
                                : "Failed to load amount"}
                        </p>
                        <button
                            type="button"
                            onClick={onClose}
                            className="mt-3 inline-flex items-center justify-center h-9 px-4 rounded-lg text-xs font-semibold border transition-all duration-200 active:scale-[0.98] border-border-control text-foreground-secondary hover:border-border-hover-solid hover:bg-accent-soft"
                        >
                            Close
                        </button>
                    </div>
                ) : amountData ? (
                    <>
                        {/* Amount breakdown */}
                        <div className="mb-5">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] mb-2 text-muted-foreground">
                                Amount Breakdown
                            </p>
                            <div className="rounded-xl border p-4 space-y-2 text-sm bg-surface border-border">
                                {/* Registration Fee row */}
                                <div
                                    className={`flex justify-between ${
                                        isPartial ? "text-foreground-faint" : "text-foreground-secondary"
                                    }`}
                                >
                                    <span>
                                        Registration Fee
                                        {isPartial && (
                                            <span className="ml-1.5 text-[10px] font-semibold uppercase tracking-wide opacity-80">
                                                (Paid)
                                            </span>
                                        )}
                                    </span>
                                    <span className="font-mono font-medium">
                                        ₹{amountData.registrationFees}
                                    </span>
                                </div>
                                <div className="flex justify-between text-foreground-secondary">
                                    <span>Doctor Fee</span>
                                    <span className="font-mono font-medium">
                                        ₹{amountData.doctorFees}
                                    </span>
                                </div>

                                <div className="flex justify-between border-t pt-2 mt-2 font-bold border-border-subtle text-foreground">
                                    <span>Amount to be Collected</span>
                                    <span className="font-mono text-lg text-action">
                                        ₹{amountToCollect}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Mode selector */}
                        <div className="mb-5">
                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] mb-2 text-muted-foreground">
                                Payment Mode
                            </p>
                            <div className="grid grid-cols-2 gap-3">
                                {/* CASH */}
                                <label
                                    className={`flex cursor-pointer items-center gap-3 p-3 rounded-xl border transition-all duration-200 ${
                                        paymentMode === PaymentMode.CASH
                                            ? "bg-accent-soft border-accent-border ring-2 ring-accent-ring"
                                            : "bg-surface border-border hover:border-border-hover"
                                    } ${
                                        collectMutation.isPending
                                            ? "opacity-60 pointer-events-none"
                                            : ""
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="paymentMode"
                                        value={PaymentMode.CASH}
                                        checked={paymentMode === PaymentMode.CASH}
                                        onChange={() => setPaymentMode(PaymentMode.CASH)}
                                        disabled={collectMutation.isPending}
                                        className="w-4 h-4 accent-accent shrink-0"
                                    />
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Banknote className="w-4 h-4 shrink-0 text-accent" />
                                        <span className="text-sm font-semibold text-foreground">Cash</span>
                                    </div>
                                </label>

                                {/* UPI */}
                                <label
                                    className={`flex cursor-pointer items-center gap-3 p-3 rounded-xl border transition-all duration-200 ${
                                        paymentMode === PaymentMode.UPI
                                            ? "bg-accent-soft border-accent-border ring-2 ring-accent-ring"
                                            : "bg-surface border-border hover:border-border-hover"
                                    } ${
                                        collectMutation.isPending
                                            ? "opacity-60 pointer-events-none"
                                            : ""
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="paymentMode"
                                        value={PaymentMode.UPI}
                                        checked={paymentMode === PaymentMode.UPI}
                                        onChange={() => setPaymentMode(PaymentMode.UPI)}
                                        disabled={collectMutation.isPending}
                                        className="w-4 h-4 accent-accent shrink-0"
                                    />
                                    <div className="flex items-center gap-2 min-w-0">
                                        <CreditCard className="w-4 h-4 shrink-0 text-accent" />
                                        <span className="text-sm font-semibold text-foreground">UPI</span>
                                    </div>
                                </label>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 pt-2 border-t border-border-subtle">
                            <button
                                type="button"
                                onClick={onClose}
                                disabled={collectMutation.isPending}
                                className="inline-flex items-center justify-center h-11 px-5 rounded-lg text-sm font-semibold border transition-all duration-200 active:scale-[0.98] flex-1 disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 border-border-control text-foreground-secondary hover:border-border-hover-solid hover:bg-surface-inset focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleCollect}
                                disabled={collectMutation.isPending}
                                className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg text-sm font-semibold flex-1 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0 bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
                            >
                                {collectMutation.isPending ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Collecting...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-4 h-4" />
                                        Collect ₹{amountToCollect}
                                    </>
                                )}
                            </button>
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    );
}