"use client";

import { useToastStore } from "@/shared/state-management/stores/toast-store";
import { useEffect, useState } from "react";

export function Toaster() {
    const { toasts } = useToastStore();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMounted(true);
    }, []);

    if (!mounted) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            aria-atomic="false"
            aria-relevant="additions"
            className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col gap-3 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[min(24rem,calc(100vw-3rem))]"
        >
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`pointer-events-auto flex w-full items-start rounded-2xl border border-white/20 border-l-4 border-l-white/60 px-4 py-3.5 text-sm font-medium leading-5 shadow-xl shadow-black/20 ring-1 ring-white/10 backdrop-blur-sm transition-all duration-200 ease-out motion-safe:animate-fade-slide-up motion-reduce:animate-none ${toast.bgColor} ${toast.textColor}`}
                >
                    <span className="min-w-0 flex-1 wrap-break-words">{toast.text}</span>
                </div>
            ))}
        </div>
    );
}
