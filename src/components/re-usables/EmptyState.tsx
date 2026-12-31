// src/components/re-usables/EmptyState.tsx
"use client";

import { AlertCircle, Info } from "lucide-react";

interface EmptyStateProps {
    /** Icon to display above the title. Pass a lucide-react icon element. */
    icon?: React.ReactNode;
    /** Main title — short and clear */
    title: string;
    /** Optional descriptive message below the title */
    message?: string;
    /** Visual variant — info = neutral themed; error = danger themed */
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
    const isError = variant === "error";

    // ===== Outer card =====
    const cardClass = isError
        ? "bg-danger-surface border-danger-border text-danger"
        : "bg-surface border-border shadow-card";

    // ===== Icon badge =====
    const iconBadgeClass = isError
        ? "bg-danger-icon-surface ring-danger-border text-danger-icon"
        : "bg-accent-soft ring-accent-ring text-accent";

    // ===== Title =====
    const titleClass = isError ? "text-danger-title" : "text-foreground";

    // ===== Message =====
    const messageClass = isError ? "text-danger" : "text-muted-foreground";

    // ===== Fallback icon =====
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