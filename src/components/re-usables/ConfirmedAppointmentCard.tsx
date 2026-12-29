"use client";

import Link from "next/link";
import {
    CheckCircle2,
    Calendar,
    Clock,
    MapPin,
    User,
    Stethoscope,
    Building2,
    Printer,
} from "lucide-react";

import { ConfirmedAppointmentCardProps, PaymentType } from "@/shared/types";
import { APP_URLS } from "@/shared/config/constants/urls";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";


export function ConfirmedAppointmentCard({
    appointment,
    paymentChoice,
    amountPaid,
    razorpayPaymentId,
    razorpayOrderId,
    backHref = APP_URLS.PATIENTS_CORNER,
    backLabel = "Back to Patients Corner",
}: ConfirmedAppointmentCardProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const totalFee = appointment.registrationFees + appointment.doctorFees;

    // Fixed type check using PaymentType Enum
    const resolvedAmountPaid =
        amountPaid !== undefined
            ? amountPaid
            : paymentChoice === PaymentType.REGISTRATION_FEE
            ? appointment.registrationFees
            : paymentChoice === PaymentType.DOCTOR_CUM_REGISTRATION_FEE
            ? totalFee
            : undefined;

    const balanceDue =
        resolvedAmountPaid !== undefined
            ? Math.max(0, totalFee - resolvedAmountPaid)
            : undefined;

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="mx-auto max-w-2xl w-full">
            {/* ===== MAIN CARD (Print Friendly) ===== */}
            <div
                className={`rounded-2xl border shadow-xl p-6 sm:p-8 animate-fade-slide-up transition-colors duration-300
                print:border-none print:shadow-none print:p-0 print:bg-white print:text-black
                ${
                    "bg-surface border-border shadow-card"
                }`}
            >
                {/* Header */}
                <div
                    className={`flex flex-wrap items-start justify-between gap-4 border-b pb-5 mb-6
                    print:border-black print:pb-4
                    border-border-subtle`}
                >
                    <div className="flex items-start gap-3">
                        <div
                            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1
                            print:bg-black print:text-white print:ring-black
                            ${
                                "bg-success-surface ring-success-ring-soft text-success"
                            }`}
                        >
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">
                                Appointment{" "}
                                <span
                                    className={`bg-clip-text text-transparent print:text-black
                                    ${
                                        "bg-gradient-to-r from-gradient-from to-gradient-to"
                                    }`}
                                >
                                    Confirmed
                                </span>
                            </h2>
                            <p
                                className={`text-xs mt-1 print:text-zinc-600 ${
                                    "text-foreground-tertiary"
                                }`}
                            >
                                Booking ID{" "}
                                <span className="font-mono font-semibold">
                                    #{appointment.appointmentId}
                                </span>{" "}
                                &bull; Added to clinic queue
                            </p>
                        </div>
                    </div>

                    <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ring-1
                        print:bg-black print:text-white print:ring-black
                        ${
                            "bg-success-surface text-success ring-success-border"
                        }`}
                    >
                        {appointment.AppointmentStatus}
                    </span>
                </div>

                {/* Details Grid */}
                <div className="space-y-6">
                    <div>
                        <p
                            className={`text-[10px] font-semibold uppercase tracking-[0.18em] mb-3 print:text-zinc-500 ${
                                "text-foreground-tertiary"
                            }`}
                        >
                            Appointment Details
                        </p>
                        <div
                            className={`grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl border
                            print:border-zinc-300 print:bg-transparent
                            ${
                                "bg-surface-soft border-border-neutral-subtle"
                            }`}
                        >
                            <DetailItem icon={<User />} label="Patient Name" value={appointment.patientName} />
                            <DetailItem icon={<Stethoscope />} label="Doctor" value={`${appointment.doctorName}`} />
                            <DetailItem icon={<Building2 />} label="Clinic" value={appointment.clinicName} />
                            <DetailItem icon={<MapPin />} label="Location" value={appointment.clinicLocation} />
                            <DetailItem icon={<Calendar />} label="Date" value={appointment.appointmentDate} />
                            <DetailItem icon={<Clock />} label="Time" value={appointment.appointmentTime} />
                        </div>
                    </div>

                    {/* Fee Summary */}
                    <div>
                        <p
                            className={`text-[10px] font-semibold uppercase tracking-[0.18em] mb-3 print:text-zinc-500 ${
                                "text-foreground-tertiary"
                            }`}
                        >
                            Fee & Payment Summary
                        </p>
                        <div
                            className={`rounded-xl border p-4 sm:p-5 space-y-3 text-sm
                            print:border-zinc-300 print:bg-transparent
                            ${
                                "bg-surface-muted border-border"
                            }`}
                        >
                            <div className={`flex justify-between text-foreground-secondary`}>
                                <span>Registration Fee</span>
                                <span className="font-mono font-medium">₹{appointment.registrationFees}</span>
                            </div>
                            <div className={`flex justify-between text-foreground-secondary`}>
                                <span>Doctor Consultation Fee</span>
                                <span className="font-mono font-medium">₹{appointment.doctorFees}</span>
                            </div>

                            <div
                                className={`flex justify-between border-t pt-3 font-bold
                                print:border-zinc-300
                                border-border text-foreground`}
                            >
                                <span>Total Appointment Fee</span>
                                <span className="font-mono">₹{totalFee}</span>
                            </div>

                            {paymentChoice && (
                                <div
                                    className={`flex justify-between border-t pt-3 text-xs
                                    print:border-zinc-300
                                    border-border-subtle text-foreground-tertiary`}
                                >
                                    <span>Payment Option</span>
                                    <span className="font-semibold text-right">
                                        {paymentChoice === PaymentType.REGISTRATION_FEE
                                            ? "Registration Fee Only"
                                            : "Registration + Doctor Fee"}
                                    </span>
                                </div>
                            )}

                            {resolvedAmountPaid !== undefined && (
                                <div
                                    className={`flex justify-between font-semibold
                                    ${isDark ? "text-emerald-300" : "text-emerald-600"}`}
                                >
                                    <span>Amount Paid Online</span>
                                    <span className="font-mono">₹{resolvedAmountPaid}</span>
                                </div>
                            )}

                            {balanceDue !== undefined && (
                                <div
                                    className={`flex justify-between font-medium rounded-lg px-3 py-2 -mx-1
                                    ${
                                        balanceDue > 0
                                            ? "bg-warning-surface text-warning"
                                            : "bg-success-surface text-success"
                                    }`}
                                >
                                    <span>Balance Due at Clinic</span>
                                    <span className="font-bold font-mono">
                                        {balanceDue > 0 ? `₹${balanceDue}` : "₹0 (Paid in Full)"}
                                    </span>
                                </div>
                            )}

                            {(razorpayPaymentId || razorpayOrderId) && (
                                <div className={`space-y-1.5 border-t pt-3 print:border-zinc-300 border-border-subtle`}>
                                    {razorpayPaymentId && (
                                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-xs">
                                            <span className="text-zinc-500">Payment ID</span>
                                            <span className={`font-mono break-all text-foreground-secondary`}>{razorpayPaymentId}</span>
                                        </div>
                                    )}
                                    {razorpayOrderId && (
                                        <div className="flex flex-col sm:flex-row sm:justify-between gap-1 text-xs">
                                            <span className="text-zinc-500">Order ID</span>
                                            <span className={`font-mono break-all text-foreground-secondary`}>{razorpayOrderId}</span>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Actions (Hidden on Print) */}
                <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
                    <button
                        type="button"
                        onClick={handlePrint}
                        className={`inline-flex items-center justify-center gap-2 h-11 w-full sm:w-auto px-5 rounded-lg text-sm font-semibold border
                        transition-all duration-200 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            "border-border-control text-foreground-secondary hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-action-offset"
                        }`}
                    >
                        <Printer className="h-4 w-4" />
                        Print / Save PDF
                    </button>

                    <Link
                        href={backHref}
                        className={`inline-flex items-center justify-center gap-2 h-11 w-full sm:w-auto px-5 rounded-lg text-sm font-semibold
                        transition-all duration-200 ease-out
                        hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
                        }`}
                    >
                        {backLabel}
                    </Link>
                </div>
            </div>
        </div>
    );
}

// ===== Helper Component for Details Grid =====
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
                className={`mt-0.5 shrink-0 [&>svg]:w-4 [&>svg]:h-4 print:text-black
                text-accent-medium`}
            >
                {icon}
            </span>
            <div className="min-w-0">
                <p
                    className={`text-[10px] uppercase tracking-wider font-medium print:text-zinc-500
                    text-zinc-500`}
                >
                    {label}
                </p>
                <p className={`text-sm font-semibold truncate print:text-black text-foreground`}>
                    {value}
                </p>
            </div>
        </div>
    );
}