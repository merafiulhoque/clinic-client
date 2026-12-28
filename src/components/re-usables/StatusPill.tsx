"use client";

import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import { AppointmentStatus, BookingPaymentStatus } from "@/shared/types";

type Theme = "light" | "dark";

// ===== Color maps (explicit, exhaustive) =====
// Update here whenever a new enum value is added (frontend + backend together).

const APPOINTMENT_STATUS_COLORS: Record<Theme, Record<AppointmentStatus, string>> = {
    light: {
        [AppointmentStatus.PENDING]: "bg-amber-50 text-amber-700 ring-amber-200",
        [AppointmentStatus.CONFIRMED]: "bg-emerald-50 text-emerald-700 ring-emerald-200",
        [AppointmentStatus.CANCELLED]: "bg-red-50 text-red-700 ring-red-200",
    },
    dark: {
        [AppointmentStatus.PENDING]: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
        [AppointmentStatus.CONFIRMED]: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
        [AppointmentStatus.CANCELLED]: "bg-red-500/10 text-red-300 ring-red-500/30",
    },
};

const PAYMENT_STATUS_COLORS: Record<Theme, Record<BookingPaymentStatus, string>> = {
    light: {
        [BookingPaymentStatus.UNPAID]: "bg-amber-50 text-amber-700 ring-amber-200",
        [BookingPaymentStatus.PARTIAL]: "bg-sky-50 text-sky-700 ring-sky-200",
        [BookingPaymentStatus.PAID]: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    },
    dark: {
        [BookingPaymentStatus.UNPAID]: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
        [BookingPaymentStatus.PARTIAL]: "bg-sky-500/10 text-sky-300 ring-sky-500/30",
        [BookingPaymentStatus.PAID]: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
    },
};

// ===== Dot color maps (small indicator inside pill) =====

const APPOINTMENT_STATUS_DOTS: Record<Theme, Record<AppointmentStatus, string>> = {
    light: {
        [AppointmentStatus.PENDING]: "bg-amber-500",
        [AppointmentStatus.CONFIRMED]: "bg-emerald-500",
        [AppointmentStatus.CANCELLED]: "bg-red-500",
    },
    dark: {
        [AppointmentStatus.PENDING]: "bg-amber-400",
        [AppointmentStatus.CONFIRMED]: "bg-emerald-400",
        [AppointmentStatus.CANCELLED]: "bg-red-400",
    },
};

const PAYMENT_STATUS_DOTS: Record<Theme, Record<BookingPaymentStatus, string>> = {
    light: {
        [BookingPaymentStatus.UNPAID]: "bg-amber-500",
        [BookingPaymentStatus.PARTIAL]: "bg-sky-500",
        [BookingPaymentStatus.PAID]: "bg-emerald-500",
    },
    dark: {
        [BookingPaymentStatus.UNPAID]: "bg-amber-400",
        [BookingPaymentStatus.PARTIAL]: "bg-sky-400",
        [BookingPaymentStatus.PAID]: "bg-emerald-400",
    },
};

// ===== Fallback (unknown enum value) =====
const FALLBACK_COLOR: Record<Theme, string> = {
    light: "bg-zinc-100 text-zinc-700 ring-zinc-300",
    dark: "bg-zinc-800 text-zinc-300 ring-zinc-700",
};

const FALLBACK_DOT: Record<Theme, string> = {
    light: "bg-zinc-400",
    dark: "bg-zinc-500",
};

// ===== Props (discriminated union) =====
interface AppointmentStatusPillProps {
    kind: "appointment";
    status: AppointmentStatus;
}

interface PaymentStatusPillProps {
    kind: "payment";
    status: BookingPaymentStatus;
}

type StatusPillProps = AppointmentStatusPillProps | PaymentStatusPillProps;

export function StatusPill(props: StatusPillProps) {
    const { theme } = useThemeStore();
    const t: Theme = theme === "dark" ? "dark" : "light";

    let colorClass = FALLBACK_COLOR[t];
    let dotClass = FALLBACK_DOT[t];

    if (props.kind === "appointment") {
        const color = APPOINTMENT_STATUS_COLORS[t][props.status];
        const dot = APPOINTMENT_STATUS_DOTS[t][props.status];
        if (color) {
            colorClass = color;
            dotClass = dot;
        } else if (process.env.NODE_ENV !== "production") {
            console.warn(`[StatusPill] Unmapped appointment status: "${props.status}".`);
        }
    } else {
        const color = PAYMENT_STATUS_COLORS[t][props.status];
        const dot = PAYMENT_STATUS_DOTS[t][props.status];
        if (color) {
            colorClass = color;
            dotClass = dot;
        } else if (process.env.NODE_ENV !== "production") {
            console.warn(`[StatusPill] Unmapped payment status: "${props.status}".`);
        }
    }

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ring-1 whitespace-nowrap ${colorClass}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
            {props.status}
        </span>
    );
}