"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
    ArrowLeft,
    Calendar,
    Clock,
    CreditCard,
    Download,
    Phone,
    Stethoscope,
    User,
    Award,
    FileBadge,
    Briefcase,
    CheckCircle2,
    AlertCircle,
    Receipt,
    Loader2,
    ShieldCheck,
} from "lucide-react";

import {
    PaymentStatus,
    PaymentType,
    ViewAppointmentStatusType,
} from "@/shared/types";
import { showToast } from "@/shared/state-management/stores/toast-store";
import { createOrderAction } from "@/actions/payment/createOrder";
import { verifyPaymentAction } from "@/actions/payment/verifyPayment";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { isRazorpayOrderResponse, RazorpayCheckoutOptions, RazorpayFailureResponse, RazorpayInstance, RazorpayOrderResponse, RazorpaySuccessResponse } from "@/shared/types/razorpayTypes";


declare global {
    interface Window {
        Razorpay: new (
            options: RazorpayCheckoutOptions
        ) => RazorpayInstance;
    }
}

interface AppointmentStatusReceiptProps {
    appointmentId: number;
    details: ViewAppointmentStatusType;
    onBack: () => void;
    onPaymentVerified: () => void;
}

const formatDate = (value: Date | string | null) => {
    if (!value) return "—";
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatPaymentType = (type: PaymentType) =>
    type === PaymentType.REGISTRATION_FEE
        ? "Registration Fee Only"
        : "Registration + Doctor Fee";

const formatEnumText = (value: string | number) =>
    String(value)
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());

export function AppointmentStatusReceipt({
    appointmentId,
    details,
    onBack,
    onPaymentVerified,
}: AppointmentStatusReceiptProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const [selectedPaymentType, setSelectedPaymentType] = useState<PaymentType>(
        details.paymentType ?? PaymentType.DOCTOR_CUM_REGISTRATION_FEE
    );

    const isPendingPayment =
        details.paymentStatus === PaymentStatus.PENDING ||
        String(details.paymentStatus).toUpperCase() === "PENDING";

    // Payment status pill color
    const paymentStatusStyle = (status: string | number) => {
        const s = String(status).toUpperCase();
        if (s.includes("PAID") || s.includes("SUCCESS") || s.includes("COMPLETE")) {
            return isDark
                ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30"
                : "bg-emerald-50 text-emerald-700 ring-emerald-200";
        }
        if (s.includes("PENDING")) {
            return isDark
                ? "bg-amber-500/10 text-amber-300 ring-amber-500/30"
                : "bg-amber-50 text-amber-700 ring-amber-200";
        }
        if (s.includes("FAIL") || s.includes("CANCEL")) {
            return isDark
                ? "bg-red-500/10 text-red-300 ring-red-500/30"
                : "bg-red-50 text-red-700 ring-red-200";
        }
        return isDark
            ? "bg-zinc-800 text-zinc-300 ring-zinc-700"
            : "bg-zinc-100 text-zinc-700 ring-zinc-300";
    };

    // 1. Verify Razorpay payment signature
    const verifyPaymentMutation = useMutation({
        mutationFn: (payload: RazorpaySuccessResponse) =>
            verifyPaymentAction(payload),
        onSuccess: (message) => {
            showToast({
                text: message || "Payment verified! Appointment confirmed.",
                bgColor: "bg-emerald-600",
            });
            onPaymentVerified();
        },
        onError: (err: Error) => {
            showToast({
                text: err.message || "Payment verification failed",
                bgColor: "bg-red-600",
            });
        },
    });

    // 2. Create Razorpay order & open checkout.js
    const createOrderMutation = useMutation({
        mutationFn: async (): Promise<RazorpayOrderResponse> => {
            const res: unknown = await createOrderAction({
                appointmentId,
                paymentType: selectedPaymentType,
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

            const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
            if (!razorpayKey) {
                showToast({
                    text: "Razorpay key is missing in environment configuration.",
                    bgColor: "bg-red-600",
                });
                return;
            }

            const rzp = new window.Razorpay({
                key: razorpayKey,
                amount: order.amount,
                currency: order.currency,
                name: "Clinic Appointment",
                description: `Appointment #${appointmentId} with ${details.doctorName}`,
                order_id: order.id,
                prefill: {
                    name: details.patientName,
                    contact: details.patientPhone,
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

    const isPaying =
        createOrderMutation.isPending || verifyPaymentMutation.isPending;

    // Fee breakdown for pending section
    const hasFeeBreakdown =
        "doctorFees" in details && "registrationFees" in details;

    return (
        <div className="space-y-4">

            {/* ===== Top Bar (Hidden in PDF Print) ===== */}
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden animate-fade-slide-up">
                <button
                    type="button"
                    onClick={onBack}
                    disabled={isPaying}
                    className={`group inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                    transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    disabled:opacity-50 disabled:pointer-events-none
                    ${
                        isDark
                            ? "border-zinc-700 bg-zinc-900/50 text-zinc-400 hover:border-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                            : "border-zinc-300 bg-white text-zinc-600 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
                    }`}
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Appointments
                </button>

                <button
                    type="button"
                    onClick={() => window.print()}
                    title="Save a copy of this receipt as PDF"
                    className={`group inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold
                    transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    ${
                        isDark
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 hover:border-emerald-400 focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                            : "border-indigo-300 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 hover:border-indigo-400 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
                    }`}
                >
                    <Download className="h-3.5 w-3.5" />
                    Save as PDF
                </button>
            </div>

            {/* ===== Printable Receipt Card ===== */}
            <div
                className={`rounded-2xl border shadow-xl p-5 sm:p-6 md:p-8 space-y-6 animate-fade-slide-up transition-colors duration-300
                print:border-black print:bg-white print:text-black print:shadow-none print:rounded-none
                ${
                    isDark
                        ? "bg-zinc-900/60 border-emerald-500/20 shadow-emerald-500/5"
                        : "bg-white border-amber-200 shadow-indigo-500/5"
                }`}
            >
                {/* ===== Header ===== */}
                <div
                    className={`flex flex-wrap items-start justify-between gap-4 border-b pb-5
                    print:border-black print:pb-4
                    ${isDark ? "border-emerald-500/10" : "border-amber-200/60"}`}
                >
                    <div className="flex items-start gap-3">
                        <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1
                            print:bg-black print:text-white print:ring-black
                            ${
                                isDark
                                    ? "bg-emerald-500/10 ring-emerald-500/30 text-emerald-400"
                                    : "bg-indigo-50 ring-indigo-200 text-indigo-600"
                            }`}
                        >
                            <Receipt className="h-5 w-5" />
                        </div>
                        <div>
                            <p
                                className={`text-[10px] font-semibold uppercase tracking-[0.18em] print:text-zinc-600 ${
                                    isDark ? "text-zinc-400" : "text-zinc-500"
                                }`}
                            >
                                Appointment Slip
                            </p>
                            <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight print:text-black">
                                Booking{" "}
                                <span
                                    className={`bg-clip-text text-transparent print:text-black
                                    ${
                                        isDark
                                            ? "bg-gradient-to-r from-emerald-400 to-amber-300"
                                            : "bg-gradient-to-r from-indigo-500 to-amber-500"
                                    }`}
                                >
                                    #{appointmentId}
                                </span>
                            </h2>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* In Queue pill */}
                        <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ring-1
                            print:bg-black print:text-white print:ring-black
                            ${
                                details.isInQueue
                                    ? isDark
                                        ? "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30"
                                        : "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                    : isDark
                                    ? "bg-amber-500/10 text-amber-300 ring-amber-500/30"
                                    : "bg-amber-50 text-amber-700 ring-amber-200"
                            }`}
                        >
                            {details.isInQueue ? (
                                <>
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    In Clinic Queue
                                </>
                            ) : (
                                <>
                                    <AlertCircle className="h-3.5 w-3.5" />
                                    Not in Queue
                                </>
                            )}
                        </span>

                        {/* Payment status pill */}
                        <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ring-1
                            print:bg-black print:text-white print:ring-black
                            ${paymentStatusStyle(details.paymentStatus)}`}
                        >
                            Payment: {formatEnumText(details.paymentStatus)}
                        </span>
                    </div>
                </div>

                {/* ===== Patient & Schedule ===== */}
                <Section title="Patient & Schedule" isDark={isDark}>
                    <DetailItem
                        icon={<User />}
                        label="Patient Name"
                        value={details.patientName}
                        isDark={isDark}
                    />
                    <DetailItem
                        icon={<Phone />}
                        label="Phone Number"
                        value={details.patientPhone}
                        isDark={isDark}
                    />
                    <DetailItem
                        icon={<Calendar />}
                        label="Appointment Date"
                        value={formatDate(details.appointmentDate)}
                        isDark={isDark}
                    />
                    <DetailItem
                        icon={<Clock />}
                        label="Slot Time"
                        value={details.appointmentTime}
                        isDark={isDark}
                    />
                </Section>

                {/* ===== Doctor Details ===== */}
                <Section title="Doctor Details" isDark={isDark}>
                    <DetailItem
                        icon={<Stethoscope />}
                        label="Doctor"
                        value={`${details.doctorName}`}
                        isDark={isDark}
                    />
                    <DetailItem
                        icon={<FileBadge />}
                        label="Registration No."
                        value={details.doctorRegistrationNo}
                        isDark={isDark}
                    />
                    <DetailItem
                        icon={<Award />}
                        label="Qualification"
                        value={`${details.doctorQualification}${
                            details.doctorAdditionalQualification
                                ? ` (${details.doctorAdditionalQualification})`
                                : ""
                        }`}
                        isDark={isDark}
                    />
                    {(details.doctorSpecialization || details.doctorExperience) && (
                        <DetailItem
                            icon={<Briefcase />}
                            label="Specialization & Experience"
                            value={[
                                details.doctorSpecialization,
                                details.doctorExperience,
                            ]
                                .filter(Boolean)
                                .join(" • ")}
                            isDark={isDark}
                        />
                    )}
                </Section>

                {/* ===== Payment Info ===== */}
                <Section title="Payment Information" isDark={isDark}>
                    <div
                        className={`col-span-full rounded-xl border p-4 sm:p-5 space-y-2.5 text-sm
                        print:border-zinc-300 print:bg-transparent
                        ${
                            isDark
                                ? "bg-zinc-900/40 border-emerald-500/20"
                                : "bg-white border-amber-200"
                        }`}
                    >
                        <Row label="Payment Status" isDark={isDark}>
                            <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ring-1 ${paymentStatusStyle(
                                    details.paymentStatus
                                )}`}
                            >
                                {formatEnumText(details.paymentStatus)}
                            </span>
                        </Row>

                        <Row label="Fee Plan" isDark={isDark}>
                            <span className="font-medium">
                                {formatPaymentType(details.paymentType)}
                            </span>
                        </Row>

                        <Row label="Payment Mode" isDark={isDark}>
                            <span className="font-medium">
                                {formatEnumText(details.paymentMode)}
                            </span>
                        </Row>

                        <Row label="Payment ID" isDark={isDark}>
                            <span
                                className={`font-mono text-xs break-all ${
                                    isDark ? "text-zinc-300" : "text-zinc-700"
                                }`}
                            >
                                {details.paymentId || "—"}
                            </span>
                        </Row>

                        <Row label="Payment Date" isDark={isDark}>
                            <span className="font-medium">
                                {formatDate(details.paymentDate)}
                            </span>
                        </Row>

                        <div
                            className={`flex items-center justify-between border-t pt-3 mt-3
                            print:border-zinc-300
                            ${isDark ? "border-emerald-500/20" : "border-amber-200"}`}
                        >
                            <span
                                className={`text-sm font-semibold ${
                                    isDark ? "text-zinc-200" : "text-zinc-700"
                                }`}
                            >
                                Amount
                            </span>
                            <span
                                className={`text-lg font-bold font-mono ${
                                    isDark ? "text-amber-400" : "text-indigo-600"
                                }`}
                            >
                                ₹{details.paymentAmount}
                            </span>
                        </div>
                    </div>
                </Section>

                {/* ===== Pending Payment Action (Hidden in PDF Print) ===== */}
                {isPendingPayment && (
                    <div
                        className={`space-y-4 border-t pt-5 print:hidden ${
                            isDark ? "border-emerald-500/10" : "border-amber-200/60"
                        }`}
                    >
                        <div className="flex items-center gap-2">
                            <CreditCard
                                className={`h-4 w-4 ${
                                    isDark ? "text-emerald-400" : "text-indigo-500"
                                }`}
                            />
                            <p
                                className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
                                    isDark ? "text-zinc-400" : "text-zinc-500"
                                }`}
                            >
                                Complete Pending Payment
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* Registration Only */}
                            <label
                                className={`flex cursor-pointer items-center justify-between gap-3 p-4 rounded-xl border transition-all duration-200
                                ${
                                    selectedPaymentType === PaymentType.REGISTRATION_FEE
                                        ? isDark
                                            ? "bg-emerald-500/10 border-emerald-400/60 ring-2 ring-emerald-500/30"
                                            : "bg-indigo-50 border-indigo-400/60 ring-2 ring-indigo-500/30"
                                        : isDark
                                        ? "bg-zinc-900/40 border-zinc-700/60 hover:border-zinc-500"
                                        : "bg-white border-zinc-200 hover:border-amber-300"
                                }
                                ${isPaying ? "opacity-60 pointer-events-none" : ""}`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <input
                                        type="radio"
                                        name="pendingFeeOption"
                                        disabled={isPaying}
                                        checked={
                                            selectedPaymentType ===
                                            PaymentType.REGISTRATION_FEE
                                        }
                                        onChange={() =>
                                            setSelectedPaymentType(
                                                PaymentType.REGISTRATION_FEE
                                            )
                                        }
                                        className="w-4 h-4 accent-emerald-500 shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <p
                                            className={`text-sm font-semibold ${
                                                isDark ? "text-white" : "text-black"
                                            }`}
                                        >
                                            Registration Fee Only
                                        </p>
                                        {hasFeeBreakdown && (
                                            <p
                                                className={`text-xs mt-0.5 ${
                                                    isDark
                                                        ? "text-zinc-400"
                                                        : "text-zinc-500"
                                                }`}
                                            >
                                                Pay doctor fee at clinic
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </label>

                            {/* Registration + Doctor */}
                            <label
                                className={`flex cursor-pointer items-center justify-between gap-3 p-4 rounded-xl border transition-all duration-200
                                ${
                                    selectedPaymentType ===
                                    PaymentType.DOCTOR_CUM_REGISTRATION_FEE
                                        ? isDark
                                            ? "bg-emerald-500/10 border-emerald-400/60 ring-2 ring-emerald-500/30"
                                            : "bg-indigo-50 border-indigo-400/60 ring-2 ring-indigo-500/30"
                                        : isDark
                                        ? "bg-zinc-900/40 border-zinc-700/60 hover:border-zinc-500"
                                        : "bg-white border-zinc-200 hover:border-amber-300"
                                }
                                ${isPaying ? "opacity-60 pointer-events-none" : ""}`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <input
                                        type="radio"
                                        name="pendingFeeOption"
                                        disabled={isPaying}
                                        checked={
                                            selectedPaymentType ===
                                            PaymentType.DOCTOR_CUM_REGISTRATION_FEE
                                        }
                                        onChange={() =>
                                            setSelectedPaymentType(
                                                PaymentType.DOCTOR_CUM_REGISTRATION_FEE
                                            )
                                        }
                                        className="w-4 h-4 accent-emerald-500 shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <p
                                            className={`text-sm font-semibold ${
                                                isDark ? "text-white" : "text-black"
                                            }`}
                                        >
                                            Registration + Doctor Fee
                                        </p>
                                        {hasFeeBreakdown && (
                                            <p
                                                className={`text-xs mt-0.5 ${
                                                    isDark
                                                        ? "text-zinc-400"
                                                        : "text-zinc-500"
                                                }`}
                                            >
                                                Pay full consultation fee
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </label>
                        </div>

                        <button
                            type="button"
                            onClick={() => createOrderMutation.mutate()}
                            disabled={isPaying}
                            className={`w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg text-sm font-semibold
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
                            {createOrderMutation.isPending ||
                            verifyPaymentMutation.isPending ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <ShieldCheck className="h-4 w-4" />
                            )}
                            {createOrderMutation.isPending
                                ? "Creating Order..."
                                : verifyPaymentMutation.isPending
                                ? "Verifying Payment..."
                                : "Pay Now"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

// ===== Helper Components =====
function Section({
    title,
    isDark,
    children,
}: {
    title: string;
    isDark: boolean;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-3">
            <h3
                className={`text-[10px] font-semibold uppercase tracking-[0.18em] print:text-zinc-600 ${
                    isDark ? "text-zinc-400" : "text-zinc-500"
                }`}
            >
                {title}
            </h3>
            <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl border
                print:border-zinc-300 print:bg-transparent print:p-3
                ${
                    isDark
                        ? "bg-zinc-800/40 border-zinc-700/60"
                        : "bg-amber-50/40 border-amber-200/60"
                }`}
            >
                {children}
            </div>
        </div>
    );
}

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
                className={`mt-0.5 shrink-0 [&>svg]:w-4 [&>svg]:h-4 print:text-black ${
                    isDark ? "text-emerald-400" : "text-indigo-500"
                }`}
            >
                {icon}
            </span>
            <div className="min-w-0">
                <p
                    className={`text-[10px] uppercase tracking-wider font-medium print:text-zinc-600 ${
                        isDark ? "text-zinc-500" : "text-zinc-500"
                    }`}
                >
                    {label}
                </p>
                <p
                    className={`text-sm font-semibold break-words print:text-black ${
                        isDark ? "text-white" : "text-black"
                    }`}
                >
                    {value}
                </p>
            </div>
        </div>
    );
}

function Row({
    label,
    isDark,
    children,
}: {
    label: string;
    isDark: boolean;
    children: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span
                className={`text-sm print:text-zinc-600 ${
                    isDark ? "text-zinc-400" : "text-zinc-600"
                }`}
            >
                {label}
            </span>
            <span
                className={`text-right ${isDark ? "text-zinc-200" : "text-zinc-800"}`}
            >
                {children}
            </span>
        </div>
    );
}