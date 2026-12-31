// src/components/re-usables/RefreshButton.tsx
"use client";

import { RefreshCw } from "lucide-react";

interface RefreshButtonProps {
    /** Whether the button is currently loading (shows spinning icon, disabled) */
    isFetching: boolean;
    /** Click handler — triggers a refetch */
    onClick: () => void;
    /** Optional label — defaults to "Refresh" */
    label?: string;
}

export function RefreshButton({
    isFetching,
    onClick,
    label = "Refresh",
}: RefreshButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={isFetching}
            className="inline-flex h-10 items-center gap-1.5 px-3.5 rounded-lg border text-xs font-semibold
            transition-all duration-200 ease-out
            hover:-translate-y-0.5 hover:shadow-md
            active:translate-y-0 active:scale-[0.98]
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
            disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0
            border-border-control bg-surface-control text-foreground-secondary
            hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover
            focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
        >
            <RefreshCw
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    isFetching ? "animate-spin" : ""
                }`}
            />
            {label}
        </button>
    );
}