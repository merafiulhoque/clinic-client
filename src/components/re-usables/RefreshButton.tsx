"use client";

import { RefreshCw } from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";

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
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={isFetching}
            className={`inline-flex h-10 items-center gap-1.5 px-3.5 rounded-lg border text-xs font-semibold
            transition-all duration-200 ease-out
            hover:-translate-y-0.5 hover:shadow-md
            active:translate-y-0 active:scale-[0.98]
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
            disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0
            ${
                isDark
                    ? "border-zinc-700 bg-zinc-900/50 text-zinc-300 hover:border-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                    : "border-zinc-300 bg-white text-zinc-700 hover:border-indigo-400 hover:bg-indigo-50 hover:text-indigo-600 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
            }`}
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