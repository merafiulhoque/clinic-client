"use client";

import { AlertCircle, Info } from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";

interface EmptyStateProps {
    /** Icon to display above the title. Pass a lucide-react icon element. */
    icon?: React.ReactNode;
    /** Main title — short and clear */
    title: string;
    /** Optional descriptive message below the title */
    message?: string;
    /** Visual variant — info = neutral themed; error = red themed */
    variant?: "info" | "error";
    /** Optional action element (button / link) rendered below the message */
    action?: React.ReactNode;
    /** Optional compact mode — reduces padding (useful inside tight containers) */
    compact?: boolean;
}

export function EmptyState({
    icon,
    title,
    message,
    variant = "info",
    action,
    compact = false,
}: EmptyStateProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const isError = variant === "error";

    // ===== Outer card =====
    const cardClass = isError
        ? isDark
            ? "bg-red-500/10 border-red-500/30 text-red-300"
            : "bg-red-50 border-red-200 text-red-700"
        : isDark
        ? "bg-zinc-900/60 border-emerald-500/20 shadow-emerald-500/5"
        : "bg-white border-amber-200 shadow-indigo-500/5";

    // ===== Icon badge =====
    const iconBadgeClass = isError
        ? isDark
            ? "bg-red-500/10 ring-red-500/30 text-red-400"
            : "bg-red-100 ring-red-200 text-red-500"
        : isDark
        ? "bg-emerald-500/10 ring-emerald-500/30 text-emerald-400"
        : "bg-indigo-50 ring-indigo-200 text-indigo-600";

    // ===== Title text =====
    const titleClass = isError
        ? isDark
            ? "text-red-200"
            : "text-red-800"
        : isDark
        ? "text-white"
        : "text-black";

    // ===== Message text =====
    const messageClass = isError
        ? isDark
            ? "text-red-300/90"
            : "text-red-700/90"
        : isDark
        ? "text-zinc-400"
        : "text-zinc-600";

    // ===== Fallback icon (when none is passed) =====
    const FallbackIcon = isError ? AlertCircle : Info;
    const iconElement = icon ?? <FallbackIcon className="w-5 h-5" />;

    const padding = compact ? "p-6" : "p-8 sm:p-10";

    return (
        <div
            className={`mx-auto max-w-lg w-full rounded-2xl border shadow-lg text-center animate-fade-slide-up ${padding} ${cardClass}`}
        >
            {/* Icon badge */}
            <div className="flex justify-center mb-4">
                <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full ring-2 ${iconBadgeClass}`}
                >
                    <span className="[&>svg]:w-6 [&>svg]:h-6">{iconElement}</span>
                </div>
            </div>

            {/* Title */}
            <h3 className={`text-base sm:text-lg font-semibold mb-1 ${titleClass}`}>
                {title}
            </h3>

            {/* Message */}
            {message && (
                <p className={`text-sm leading-relaxed ${messageClass}`}>{message}</p>
            )}

            {/* Optional action */}
            {action && <div className="mt-5 flex justify-center">{action}</div>}
        </div>
    );
}