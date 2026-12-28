"use client";

// src/shared/components/ui/full-screen-loader.tsx
import { Loader2 } from "lucide-react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import Image from "next/image";

interface FullScreenLoaderProps {
    message?: string;
}

export default function FullScreenLoader({ message = "Loading..." }: FullScreenLoaderProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm transition-colors duration-300 animate-fade-in ${
                isDark ? "bg-black/80 text-foreground" : "bg-[#fdfcfb]/80 text-foreground"
            }`}
        >
            {/* Glow blobs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                    className={`absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl opacity-20 ${
                        "bg-glow-primary"
                    }`}
                />
                <div
                    className={`absolute -bottom-32 -right-32 h-96 w-96 rounded-full blur-3xl opacity-20 ${
                        "bg-glow-secondary"
                    }`}
                />
            </div>

            {/* Center content */}
            <div className="relative z-10 flex flex-col items-center gap-5 animate-fade-slide-up">
                {/* Logo + pulse ring */}
                <div className="relative">
                    <span
                        className={`absolute inset-0 rounded-full animate-ping opacity-25 ${
                            "bg-accent-medium"
                        }`}
                    />
                    <div
                        className={`relative p-4 rounded-full ${
                            "bg-surface-solid ring-2 ring-accent-ring"
                        }`}
                    >
                        <Image
                            src="/favicon.ico"
                            alt="Clinic Logo"
                            width={40}
                            height={40}
                            className="h-10 w-10 rounded object-contain"
                        />
                    </div>
                </div>

                {/* Spinner + message */}
                <div className="flex items-center gap-2">
                    <Loader2
                        className={`h-5 w-5 animate-spin ${
                            "text-accent"
                        }`}
                    />
                    <span
                        className={`text-sm font-medium ${
                            "text-foreground-secondary"
                        }`}
                    >
                        {message}
                    </span>
                </div>
            </div>
        </div>
    );
}