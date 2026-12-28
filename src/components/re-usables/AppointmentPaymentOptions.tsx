"use client";

import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import {
    User,
    Stethoscope,
    Building2,
    MapPin,
    Calendar,
    Clock,
    CreditCard,
    Loader2,
    AlertCircle,
    ShieldCheck,
} from "lucide-react";

import { AppointmentInfo, PaymentType } from "@/shared/types";
import { showToast } from "@/shared/state-management/stores/toast-store";
import { verifyPaymentAction } from "@/actions/payment/verifyPayment";
import { createOrderAction } from "@/actions/payment/createOrder";
import { ConfirmedAppointmentCard } from "./ConfirmedAppointmentCard";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { isRazorpayOrderResponse, RazorpayCheckoutOptions, RazorpayFailureResponse, RazorpayInstance, RazorpayOrderResponse, RazorpaySuccessResponse } from "@/shared/types/razorpayTypes";



declare global {
    interface Window {
        Razorpay: new (
            options: RazorpayCheckoutOptions
        ) => RazorpayInstance;
    }
}

interface AppointmentPaymentOptionsProps {
    appointment: AppointmentInfo;
}

export function AppointmentPaymentOptions({
    appointment,
}: AppointmentPaymentOptionsProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const [selectedChoice, setSelectedChoice] = useState<PaymentType>(
        PaymentType.DOCTOR_CUM_REGISTRATION_FEE
    );
    const [verifiedPayment, setVerifiedPayment] =
        useState<RazorpaySuccessResponse | null>(null);

    // --- Timer Logic (30 Minutes) ---
    const [timeLeft, setTimeLeft] = useState(30 * 60); // 1800 seconds
    const isExpired = timeLeft <= 0;

    useEffect(() => {
        if (isExpired || verifiedPayment) return; // Stop timer if expired or paid
        const interval = setInterval(() => {
            setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, [isExpired, verifiedPayment]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const totalPayable =
        selectedChoice === PaymentType.REGISTRATION_FEE
            ? appointment.registrationFees
            : appointment.registrationFees + appointment.doctorFees;

    const hasDoctorFee = appointment.doctorFees > 0;

    // 1. Verify payment signature on backend
    const verifyPaymentMutation = useMutation({
        mutationFn: (payload: RazorpaySuccessResponse) =>
            verifyPaymentAction(payload),
        onSuccess: (message, variables) => {
            setVerifiedPayment(variables);
            showToast({
                text: message || "Payment verified! Appointment confirmed.",
                bgColor: "bg-emerald-600",
            });
        },
        onError: (err: Error) => {
            showToast({
                text: err.message || "Payment signature verification failed",
                bgColor: "bg-red-600",
            });
        },
    });

    // 2. Create Razorpay order on backend & launch checkout.js
    const createOrderMutation = useMutation({
        mutationFn: async (): Promise<RazorpayOrderResponse> => {
            const res: unknown = await createOrderAction({
                appointmentId: appointment.appointmentId,
                paymentType: selectedChoice,
            });

            if (
            typeof res === "object" &&
            res !== null &&
            "success" in res &&
            res.success === false
            ) {
            const message =
                "message" in res && typeof res.message === "string"
                ? res.message
                : "Invalid payment order request";

            throw new Error(message);
            }

            if (!isRazorpayOrderResponse(res)) {
            throw new Error("Invalid Razorpay order response");
            }

            return res;
        },
        onSuccess: (order) => {
            if (typeof window === "undefined" || !window.Razorpay) {
                showToast({
                    text: "Payment gateway is still loading. Please try again.",
                    bgColor: "bg-red-600",
                });
                return;
            }

            const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_TEST_API_KEY;
            if (!razorpayKey) {
                showToast({
                    text: "something went wrong",
                    bgColor: "bg-red-600",
                });
                return;
            }

            const rzp = new window.Razorpay({
                key: razorpayKey,
                amount: order.amount,
                currency: order.currency,
                name: appointment.clinicName,
                description: `Appointment with ${appointment.doctorName}`,
                order_id: order.id,
                prefill: {
                    name: appointment.patientName,
                },
                handler: (response: RazorpaySuccessResponse) => {
                    verifyPaymentMutation.mutate({
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_signature: response.razorpay_signature,
                    });
                },
            });

            rzp.on("payment.failed", (response: RazorpayFailureResponse) => {
                showToast({
                    text:
                        response?.error?.description ||
                        "Payment failed. Please try again.",
                    bgColor: "bg-red-600",
                });
            });

            rzp.open();
        },
        onError: (err: Error) => {
            showToast({
                text: err.message || "Failed to initiate payment",
                bgColor: "bg-red-600",
            });
        },
    });

    const isMutating =
        createOrderMutation.isPending || verifyPaymentMutation.isPending;

    // ===== Confirmed View =====
    if (verifiedPayment) {
        return (
            <ConfirmedAppointmentCard
                appointment={appointment}
                paymentChoice={selectedChoice}
                amountPaid={totalPayable}
                razorpayPaymentId={verifiedPayment.razorpay_payment_id}
                razorpayOrderId={verifiedPayment.razorpay_order_id}
            />
        );
    }

    // ===== Payment Options View =====
    return (
        <div
            className={`mx-auto max-w-xl w-full rounded-2xl border shadow-xl p-6 sm:p-8 animate-fade-slide-up transition-colors duration-300
            ${
                isDark
                    ? "bg-zinc-900/60 border-emerald-500/20 shadow-emerald-500/5"
                    : "bg-white border-amber-200 shadow-indigo-500/5"
            }`}
        >
            {/* Header */}
            <div
                className={`flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b pb-5 mb-5
                ${isDark ? "border-emerald-500/10" : "border-amber-200/60"}`}
            >
                <div>
                    <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                        <CreditCard className={`h-5 w-5 ${isDark ? "text-emerald-400" : "text-indigo-500"}`} />
                        Complete Payment
                    </h2>
                    <p className={`text-xs mt-1 ${isDark ? "text-zinc-400" : "text-zinc-600"}`}>
                        Complete payment to confirm your booking.
                    </p>
                </div>
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2">
                    <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ring-1
                        ${
                            isDark
                                ? "bg-amber-500/10 text-amber-300 ring-amber-500/30"
                                : "bg-amber-50 text-amber-700 ring-amber-200"
                        }`}
                    >
                        {appointment.AppointmentStatus}
                    </span>
                    <span className={`flex items-center gap-1.5 text-xs font-mono font-semibold ${isExpired ? "text-red-500" : isDark ? "text-amber-400" : "text-amber-600"}`}>
                        <Clock className="h-3.5 w-3.5" />
                        {isExpired ? "Expired" : formatTime(timeLeft)}
                    </span>
                </div>
            </div>

            {/* Appointment Details */}
            <div className="space-y-4 mb-6">
                <div
                    className={`grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl border
                    ${
                        isDark
                            ? "bg-zinc-800/40 border-zinc-700/60"
                            : "bg-amber-50/40 border-amber-200/60"
                    }`}
                >
                    <DetailItem icon={<User />} label="Patient" value={appointment.patientName} isDark={isDark} />
                    <DetailItem icon={<Stethoscope />} label="Doctor" value={`${appointment.doctorName}`} isDark={isDark} />
                    <DetailItem icon={<Building2 />} label="Clinic" value={appointment.clinicName} isDark={isDark} />
                    <DetailItem icon={<MapPin />} label="Location" value={appointment.clinicLocation} isDark={isDark} />
                    <DetailItem icon={<Calendar />} label="Date" value={appointment.appointmentDate} isDark={isDark} />
                    <DetailItem icon={<Clock />} label="Time" value={appointment.appointmentTime} isDark={isDark} />
                </div>
            </div>

            {/* Fee Selection */}
            <div className="space-y-3 mb-6">
                <p
                    className={`text-[10px] font-semibold uppercase tracking-[0.18em]
                    ${isDark ? "text-zinc-400" : "text-zinc-500"}`}
                >
                    Choose Payment Option
                </p>

                <div className="space-y-2.5">
                    {/* Option 1: Registration Only */}
                    <label
                        className={`flex cursor-pointer items-center justify-between p-4 rounded-xl border transition-all duration-200
                        ${
                            selectedChoice === PaymentType.REGISTRATION_FEE
                                ? isDark
                                    ? "bg-emerald-500/10 border-emerald-400/60 ring-2 ring-emerald-500/30"
                                    : "bg-indigo-50 border-indigo-400/60 ring-2 ring-indigo-500/30"
                                : isDark
                                ? "bg-zinc-900/40 border-zinc-700/60 hover:border-zinc-500"
                                : "bg-white border-zinc-200 hover:border-amber-300"
                        }
                        ${isMutating || isExpired ? "opacity-60 pointer-events-none" : ""}`}
                    >
                        <div className="flex items-center gap-3">
                            <input
                                type="radio"
                                name="feeChoice"
                                disabled={isMutating || isExpired}
                                checked={selectedChoice === PaymentType.REGISTRATION_FEE}
                                onChange={() => setSelectedChoice(PaymentType.REGISTRATION_FEE)}
                                className="w-4 h-4 accent-emerald-500"
                            />
                            <div>
                                <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-black"}`}>
                                    Registration Fee Only
                                </p>
                                <p className={`text-xs mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                                    Pay doctor fee (₹{appointment.doctorFees}) at the clinic
                                </p>
                            </div>
                        </div>
                        <span className={`text-sm font-bold font-mono ${isDark ? "text-white" : "text-black"}`}>
                            ₹{appointment.registrationFees}
                        </span>
                    </label>

                    {/* Option 2: Doctor + Registration (Hidden if no doctor fee) */}
                    {hasDoctorFee && (
                        <label
                            className={`flex cursor-pointer items-center justify-between p-4 rounded-xl border transition-all duration-200
                            ${
                                selectedChoice === PaymentType.DOCTOR_CUM_REGISTRATION_FEE
                                    ? isDark
                                        ? "bg-emerald-500/10 border-emerald-400/60 ring-2 ring-emerald-500/30"
                                        : "bg-indigo-50 border-indigo-400/60 ring-2 ring-indigo-500/30"
                                    : isDark
                                    ? "bg-zinc-900/40 border-zinc-700/60 hover:border-zinc-500"
                                    : "bg-white border-zinc-200 hover:border-amber-300"
                            }
                            ${isMutating || isExpired ? "opacity-60 pointer-events-none" : ""}`}
                        >
                            <div className="flex items-center gap-3">
                                <input
                                    type="radio"
                                    name="feeChoice"
                                    disabled={isMutating || isExpired}
                                    checked={selectedChoice === PaymentType.DOCTOR_CUM_REGISTRATION_FEE}
                                    onChange={() => setSelectedChoice(PaymentType.DOCTOR_CUM_REGISTRATION_FEE)}
                                    className="w-4 h-4 accent-emerald-500"
                                />
                                <div>
                                    <p className={`text-sm font-semibold ${isDark ? "text-white" : "text-black"}`}>
                                        Registration + Doctor Fee
                                    </p>
                                    <p className={`text-xs mt-0.5 ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                                        ₹{appointment.registrationFees} registration + ₹{appointment.doctorFees} doctor
                                    </p>
                                </div>
                            </div>
                            <span className={`text-sm font-bold font-mono ${isDark ? "text-white" : "text-black"}`}>
                                ₹{appointment.registrationFees + appointment.doctorFees}
                            </span>
                        </label>
                    )}
                </div>
            </div>

            {/* Summary & Action */}
            <div className={`border-t pt-5 ${isDark ? "border-emerald-500/10" : "border-amber-200/60"}`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className={`text-xs font-medium ${isDark ? "text-zinc-400" : "text-zinc-500"}`}>
                            Total Amount
                        </p>
                        <p className={`text-2xl font-bold font-mono ${isDark ? "text-amber-400" : "text-indigo-600"}`}>
                            ₹{totalPayable}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => createOrderMutation.mutate()}
                        disabled={isMutating || isExpired || !hasDoctorFee && selectedChoice === PaymentType.DOCTOR_CUM_REGISTRATION_FEE}
                        className={`inline-flex items-center justify-center gap-2 h-11 w-full sm:w-auto px-6 rounded-lg text-sm font-semibold
                        transition-all duration-200 ease-out
                        hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0
                        ${
                            isDark
                                ? "bg-amber-400 text-black hover:bg-amber-300 focus-visible:ring-amber-400 focus-visible:ring-offset-zinc-900"
                                : "bg-indigo-600 text-white hover:bg-indigo-500 focus-visible:ring-indigo-500 focus-visible:ring-offset-white"
                        }`}
                    >
                        {createOrderMutation.isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <ShieldCheck className="h-4 w-4" />
                        )}
                        {isExpired
                            ? "Payment window expired"
                            : createOrderMutation.isPending
                            ? "Creating Order..."
                            : verifyPaymentMutation.isPending
                            ? "Verifying Payment..."
                            : `Pay ₹${totalPayable}`}
                    </button>
                </div>
                {isExpired && (
                    <p className="mt-3 text-xs text-red-500 flex items-center gap-1.5 animate-fade-slide-up">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Your 30-minute booking window has expired. Please book a new slot.
                    </p>
                )}
                {!isExpired && (
                    <p className="mt-3 text-xs flex items-center justify-center sm:justify-start gap-1.5 text-zinc-500">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Secure payment powered by Razorpay
                    </p>
                )}
            </div>
        </div>
    );
}

// ===== Helper Component =====
function DetailItem({
    icon,
    label,
    value,
    isDark,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    isDark: boolean;
}) {
    return (
        <div className="flex items-start gap-2.5">
            <span
                className={`mt-0.5 shrink-0 [&>svg]:w-4 [&>svg]:h-4
                ${isDark ? "text-emerald-400" : "text-indigo-500"}`}
            >
                {icon}
            </span>
            <div className="min-w-0">
                <p
                    className={`text-[10px] uppercase tracking-wider font-medium
                    ${isDark ? "text-zinc-500" : "text-zinc-500"}`}
                >
                    {label}
                </p>
                <p className={`text-sm font-semibold truncate ${isDark ? "text-white" : "text-black"}`}>
                    {value}
                </p>
            </div>
        </div>
    );
}