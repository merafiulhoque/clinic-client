"use client";

import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { AppointmentStatus, BookingPaymentStatus } from "@/shared/types";

// ===== Color maps (explicit, exhaustive) =====
// Update here whenever a new enum value is added (frontend + backend together).
// Keys must match the enum values exactly.

const APPOINTMENT_STATUS_COLORS = {
    light: {
        Pending: "bg-amber-50 text-amber-700 ring-amber-200",
        Confirmed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        Cancelled: "bg-red-50 text-red-700 ring-red-200",
    },
    dark: {
        Pending: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
        Confirmed: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
        Cancelled: "bg-red-500/10 text-red-300 ring-red-500/30",
    },
};

const PAYMENT_STATUS_COLORS = {
    light: {
        Unpaid: "bg-amber-50 text-amber-700 ring-200 ring-amber-200",
        "Partial Paid": "bg-sky-50 text-sky-700 ring-sky-200",
        "Fully Paid": "bg-emerald-50 text-emerald-700 ring-emerald-200",
    },
    dark: {
        Unpaid: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
        "Partial Paid": "bg-sky-500/10 text-sky-300 ring-sky-500/30",
        "Fully Paid": "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
    },
};

// ===== Dot color maps (small indicator inside pill) =====
const APPOINTMENT_STATUS_DOTS = {
    light: {
        Pending: "bg-amber-500",
        Confirmed: "bg-emerald-500",
        Cancelled: "bg-red-500",
    },
    dark: {
        Pending: "bg-amber-400",
        Confirmed: "bg-emerald-400",
        Cancelled: "bg-red-400",
    },
};

const PAYMENT_STATUS_DOTS = {
    light: {
        Unpaid: "bg-amber-500",
        "Partial Paid": "bg-sky-500",
        "Fully Paid": "bg-emerald-500",
    },
    dark: {
        Unpaid: "bg-amber-400",
        "Partial Paid": "bg-sky-400",
        "Fully Paid": "bg-emerald-400",
    },
};

// ===== Fallback (unknown enum value) — safe in prod, warns in dev =====
const FALLBACK_COLOR = {
    light: "bg-zinc-100 text-zinc-700 ring-zinc-300",
    dark: "bg-zinc-800 text-zinc-300 ring-zinc-700",
};

const FALLBACK_DOT = {
    light: "bg-zinc-400",
    dark: "bg-zinc-500",
};

// ===== Props (discriminated union — strict typing) =====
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
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    let colorClass = isDark ? FALLBACK_COLOR.dark : FALLBACK_COLOR.light;
    let dotClass = isDark ? FALLBACK_DOT.dark : FALLBACK_DOT.light;

    if (kind === "appointment") {
        const map = isDark
            ? APPOINTMENT_STATUS_COLORS.dark
            : APPOINTMENT_STATUS_COLORS.light;
        const dotMap = isDark
            ? APPOINTMENT_STATUS_DOTS.dark
            : APPOINTMENT_STATUS_DOTS.light;

        const mapped = map[status as keyof typeof map];
        if (mapped) {
            colorClass = mapped;
            dotClass = dotMap[status as keyof typeof dotMap] ?? dotClass;
        } else if (process.env.NODE_ENV !== "production") {
            console.warn(
                `[StatusPill] Unmapped appointment status: "${status}". Add to APPOINTMENT_STATUS_COLORS.`
            );
        }
    } else {
        const map = isDark
            ? PAYMENT_STATUS_COLORS.dark
            : PAYMENT_STATUS_COLORS.light;
        const dotMap = isDark
            ? PAYMENT_STATUS_DOTS.dark
            : PAYMENT_STATUS_DOTS.light;

        const mapped = map[status as keyof typeof map];
        if (mapped) {
            colorClass = mapped;
            dotClass = dotMap[status as keyof typeof dotMap] ?? dotClass;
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