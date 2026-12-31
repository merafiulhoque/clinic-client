"use client";

import { AppointmentStatus, BookingPaymentStatus } from "@/shared/types";

// ===== Color maps (explicit, exhaustive) =====
// Update here whenever a new enum value is added (frontend + backend together).

const APPOINTMENT_STATUS_COLORS: Record<AppointmentStatus, string> = {
    PENDING: "bg-warning-surface text-warning ring-warning-border",
    CONFIRMED: "bg-success-surface text-success ring-success-border",
    CANCELLED: "bg-danger-surface text-danger ring-danger-border",
};

const PAYMENT_STATUS_COLORS: Record<BookingPaymentStatus, string> = {
    UNPAID: "bg-warning-surface text-warning ring-warning-border",
    PARTIAL: "bg-surface-inset text-foreground-secondary ring-border-control",
    PAID: "bg-success-surface text-success ring-success-border",
};

// ===== Dot colors =====
const APPOINTMENT_STATUS_DOTS: Record<AppointmentStatus, string> = {
    PENDING: "bg-warning-medium",
    CONFIRMED: "bg-success-medium",
    CANCELLED: "bg-danger-icon",
};

const PAYMENT_STATUS_DOTS: Record<BookingPaymentStatus, string> = {
    UNPAID: "bg-warning-medium",
    PARTIAL: "bg-foreground-tertiary",
    PAID: "bg-success-medium",
};

// ===== Fallback (unknown enum value) =====
const FALLBACK_COLOR = "bg-surface-inset text-muted-foreground ring-border";
const FALLBACK_DOT = "bg-foreground-tertiary";

interface AppointmentStatusPillProps {
    kind: "appointment";
    status: AppointmentStatus;
}

interface PaymentStatusPillProps {
    kind: "payment";
    status: BookingPaymentStatus;
}

type StatusPillProps = AppointmentStatusPillProps | PaymentStatusPillProps;

export function StatusPill({ kind, status }: StatusPillProps) {
    let colorClass = FALLBACK_COLOR;
    let dotClass = FALLBACK_DOT;

    if (kind === "appointment") {
        const mapped = APPOINTMENT_STATUS_COLORS[status];
        if (mapped) {
            colorClass = mapped;
            dotClass = APPOINTMENT_STATUS_DOTS[status] ?? dotClass;
        } else if (process.env.NODE_ENV !== "production") {
            console.warn(
                `[StatusPill] Unmapped appointment status: "${status}". Add to APPOINTMENT_STATUS_COLORS.`
            );
        }
    } else {
        const mapped = PAYMENT_STATUS_COLORS[status];
        if (mapped) {
            colorClass = mapped;
            dotClass = PAYMENT_STATUS_DOTS[status] ?? dotClass;
        } else if (process.env.NODE_ENV !== "production") {
            console.warn(
                `[StatusPill] Unmapped payment status: "${status}". Add to PAYMENT_STATUS_COLORS.`
            );
        }
    }

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ring-1 whitespace-nowrap ${colorClass}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
            {status}
        </span>
    );
}