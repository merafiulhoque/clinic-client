"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";

interface FullScreenLoaderProps {
    message?: string;
    /** Optional 0–100. Omit for an endless looping liquid animation. */
    progress?: number;
    /** true while work is running. Defaults to true. */
    busy?: boolean;
    /** Minimum time in ms the loader stays visible once shown. */
    minMs?: number;
}

const LIQUID_CSS = `
@keyframes liquid-fill {
    0%   { transform: translateY(100%); }
    50%  { transform: translateY(28%); }
    100% { transform: translateY(100%); }
}
@keyframes liquid-wave {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
}
.liquid-fill { animation: liquid-fill 3.6s ease-in-out infinite; }
.liquid-wave { animation: liquid-wave 2.4s linear infinite; }
.liquid-wave-slow { animation: liquid-wave 3.6s linear infinite reverse; }

@media (prefers-reduced-motion: reduce) {
    .liquid-fill { animation: none; transform: translateY(40%); }
    .liquid-wave, .liquid-wave-slow { animation: none; }
}
`;

const WAVE_PATH = "M0 20 Q75 0 150 20 T300 20 T450 20 T600 20 V40 H0 Z";

export default function FullScreenLoader({
    message = "Loading...",
    progress,
    busy = true,
    minMs = 1200,
}: FullScreenLoaderProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    // Derive `visible` from `busy` + an internal "hold until" timer.
    // - When busy goes true → visible, and record the time it became visible.
    // - When busy goes false → keep visible until minMs has elapsed since shown.
    const [visible, setVisible] = useState(busy);
    const shownAtRef = useRef<number | null>(null);

    useEffect(() => {
        if (busy) {
            // Start showing — record timestamp (impure, but inside effect — allowed)
            shownAtRef.current = performance.now();
            // Deferred — do not call setState synchronously here (React lint rule)
            const showTimer = setTimeout(() => setVisible(true), 0);
            return () => clearTimeout(showTimer);
        }

        if (!visible) return;

        // busy → false — keep visible until minMs elapsed
        const elapsed =
            shownAtRef.current === null
                ? minMs
                : performance.now() - shownAtRef.current;
        const remaining = Math.max(0, minMs - elapsed);

        const hideTimer = setTimeout(() => setVisible(false), remaining);
        return () => clearTimeout(hideTimer);
    }, [busy, minMs, visible]);

    if (!visible) return null;

    const isControlled = typeof progress === "number";
    const level = isControlled ? Math.min(100, Math.max(0, progress)) : null;

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden backdrop-blur-md transition-colors duration-500 animate-fade-in ${
                isDark ? "bg-black/80 text-foreground" : "bg-[#fdfcfb]/80 text-foreground"
            }`}
            role="status"
            aria-live="polite"
            aria-busy="true"
        >
            <style>{LIQUID_CSS}</style>

            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl opacity-20 animate-pulse bg-glow-primary" />
                <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full blur-3xl opacity-20 animate-pulse bg-glow-secondary" />
            </div>

            <div className="relative z-10 flex flex-col items-center gap-6 animate-fade-slide-up">
                <div className="relative h-28 w-28">
                    <span className="absolute -inset-3 rounded-full bg-accent-medium opacity-20 blur-xl" />

                    <div className="absolute inset-0 overflow-hidden rounded-full bg-surface-solid ring-2 ring-accent-ring shadow-xl">
                        <div
                            className={`absolute inset-0 text-accent ${
                                isControlled
                                    ? "transition-transform duration-700 ease-out"
                                    : "liquid-fill"
                            }`}
                            style={
                                isControlled
                                    ? { transform: `translateY(${100 - (level ?? 0)}%)` }
                                    : undefined
                            }
                        >
                            <div className="absolute left-0 top-0 h-4 w-[200%] opacity-40 liquid-wave-slow">
                                <svg
                                    viewBox="0 0 600 40"
                                    preserveAspectRatio="none"
                                    className="h-full w-full fill-current"
                                >
                                    <path d={WAVE_PATH} />
                                </svg>
                            </div>

                            <div className="absolute left-0 top-0 h-3.5 w-[200%] -translate-y-px liquid-wave">
                                <svg
                                    viewBox="0 0 600 40"
                                    preserveAspectRatio="none"
                                    className="h-full w-full fill-current opacity-70"
                                >
                                    <path d={WAVE_PATH} />
                                </svg>
                            </div>

                            <div className="absolute inset-x-0 top-2 bottom-0 bg-current opacity-60" />
                        </div>

                        <div className="relative z-10 flex h-full w-full items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/favicon.ico"
                                alt="Clinic Logo"
                                width={44}
                                height={44}
                                className="h-11 w-11 rounded object-contain drop-shadow-md"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {!isControlled && (
                        <Loader2 className="h-4 w-4 animate-spin text-accent" />
                    )}
                    <span className="text-sm font-medium text-foreground-secondary tabular-nums">
                        {message}
                        {isControlled && ` ${Math.round(level ?? 0)}%`}
                    </span>
                </div>
            </div>
        </div>
    );
}