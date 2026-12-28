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
            return "bg-success-surface text-success ring-success-border";
        }
        if (s.includes("PENDING")) {
            return "bg-warning-surface text-warning ring-warning-border";
        }
        if (s.includes("FAIL") || s.includes("CANCEL")) {
            return "bg-danger-surface text-danger ring-danger-border";
        }
        return "bg-surface-inset text-foreground-secondary ring-border-control";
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
                        "border-border-control bg-surface-control text-muted-foreground hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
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
                        isDark ? "border-emerald-500/30 bg-accent-soft text-accent-hover hover:bg-emerald-500/20 hover:border-border-hover-solid focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset" : "border-indigo-300 bg-accent-soft text-accent-hover hover:bg-indigo-100 hover:border-border-hover-solid focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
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
                    "bg-surface border-border shadow-card"
                }`}
            >
                {/* ===== Header ===== */}
                <div
                    className={`flex flex-wrap items-start justify-between gap-4 border-b pb-5
                    print:border-black print:pb-4
                    border-border-subtle`}
                >
                    <div className="flex items-start gap-3">
                        <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ring-1
                            print:bg-black print:text-white print:ring-black
                            ${
                                "bg-accent-soft ring-accent-border text-accent"
                            }`}
                        >
                            <Receipt className="h-5 w-5" />
                        </div>
                        <div>
                            <p
                                className={`text-[10px] font-semibold uppercase tracking-[0.18em] print:text-zinc-600 ${
                                    "text-foreground-tertiary"
                                }`}
                            >
                                Appointment Slip
                            </p>
                            <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight print:text-black">
                                Booking{" "}
                                <span
                                    className={`bg-clip-text text-transparent print:text-black
                                    ${
                                        "bg-gradient-to-r from-gradient-from to-gradient-to"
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
                                    ? "bg-success-surface text-success ring-success-border"
                                    : "bg-warning-surface text-warning ring-warning-border"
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
                <Section title="Patient & Schedule">
                    <DetailItem
                        icon={<User />}
                        label="Patient Name"
                        value={details.patientName}

                    />
                    <DetailItem
                        icon={<Phone />}
                        label="Phone Number"
                        value={details.patientPhone}

                    />
                    <DetailItem
                        icon={<Calendar />}
                        label="Appointment Date"
                        value={formatDate(details.appointmentDate)}

                    />
                    <DetailItem
                        icon={<Clock />}
                        label="Slot Time"
                        value={details.appointmentTime}

                    />
                </Section>

                {/* ===== Doctor Details ===== */}
                <Section title="Doctor Details">
                    <DetailItem
                        icon={<Stethoscope />}
                        label="Doctor"
                        value={`${details.doctorName}`}

                    />
                    <DetailItem
                        icon={<FileBadge />}
                        label="Registration No."
                        value={details.doctorRegistrationNo}

                    />
                    <DetailItem
                        icon={<Award />}
                        label="Qualification"
                        value={`${details.doctorQualification}${
                            details.doctorAdditionalQualification
                                ? ` (${details.doctorAdditionalQualification})`
                                : ""
                        }`}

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

                        />
                    )}
                </Section>

                {/* ===== Payment Info ===== */}
                <Section title="Payment Information">
                    <div
                        className={`col-span-full rounded-xl border p-4 sm:p-5 space-y-2.5 text-sm
                        print:border-zinc-300 print:bg-transparent
                        ${
                            "bg-surface-muted border-border"
                        }`}
                    >
                        <Row label="Payment Status">
                            <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ring-1 ${paymentStatusStyle(
                                    details.paymentStatus
                                )}`}
                            >
                                {formatEnumText(details.paymentStatus)}
                            </span>
                        </Row>

                        <Row label="Fee Plan">
                            <span className="font-medium">
                                {formatPaymentType(details.paymentType)}
                            </span>
                        </Row>

                        <Row label="Payment Mode">
                            <span className="font-medium">
                                {formatEnumText(details.paymentMode)}
                            </span>
                        </Row>

                        <Row label="Payment ID">
                            <span
                                className={`font-mono text-xs break-all ${
                                    "text-foreground-secondary"
                                }`}
                            >
                                {details.paymentId || "—"}
                            </span>
                        </Row>

                        <Row label="Payment Date">
                            <span className="font-medium">
                                {formatDate(details.paymentDate)}
                            </span>
                        </Row>

                        <div
                            className={`flex items-center justify-between border-t pt-3 mt-3
                            print:border-zinc-300
                            border-border`}
                        >
                            <span
                                className={`text-sm font-semibold ${
                                    "text-foreground-secondary-strong"
                                }`}
                            >
                                Amount
                            </span>
                            <span
                                className={`text-lg font-bold font-mono ${
                                    "text-action"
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
                            "border-border-subtle"
                        }`}
                    >
                        <div className="flex items-center gap-2">
                            <CreditCard
                                className={`h-4 w-4 ${
                                    "text-accent-medium"
                                }`}
                            />
                            <p
                                className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
                                    "text-foreground-tertiary"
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
                                        ? "bg-accent-soft border-border-hover ring-2 ring-accent-ring"
                                        : "bg-surface-muted border-border-neutral-card hover:border-border-neutral-hover"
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
                                                "text-foreground"
                                            }`}
                                        >
                                            Registration Fee Only
                                        </p>
                                        {hasFeeBreakdown && (
                                            <p
                                                className={`text-xs mt-0.5 ${
                                                    "text-foreground-tertiary"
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
                                        ? "bg-accent-soft border-border-hover ring-2 ring-accent-ring"
                                        : "bg-surface-muted border-border-neutral-card hover:border-border-neutral-hover"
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
                                                "text-foreground"
                                            }`}
                                        >
                                            Registration + Doctor Fee
                                        </p>
                                        {hasFeeBreakdown && (
                                            <p
                                                className={`text-xs mt-0.5 ${
                                                    "text-foreground-tertiary"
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
                                "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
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
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-3">
            <h3
                className={`text-[10px] font-semibold uppercase tracking-[0.18em] print:text-zinc-600 ${
                    "text-foreground-tertiary"
                }`}
            >
                {title}
            </h3>
            <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl border
                print:border-zinc-300 print:bg-transparent print:p-3
                ${
                    "bg-surface-soft border-border-neutral-subtle"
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
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-2.5">
            <span
                className={`mt-0.5 shrink-0 [&>svg]:w-4 [&>svg]:h-4 print:text-black ${
                    "text-accent-medium"
                }`}
            >
                {icon}
            </span>
            <div className="min-w-0">
                <p
                    className={`text-[10px] uppercase tracking-wider font-medium print:text-zinc-600 ${
                        "text-zinc-500"
                    }`}
                >
                    {label}
                </p>
                <p
                    className={`text-sm font-semibold break-words print:text-black ${
                        "text-foreground"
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
    children,
}: {
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span
                className={`text-sm print:text-zinc-600 ${
                    "text-muted-foreground"
                }`}
            >
                {label}
            </span>
            <span
                className={`text-right text-foreground-strong`}
            >
                {children}
            </span>
        </div>
    );
}
