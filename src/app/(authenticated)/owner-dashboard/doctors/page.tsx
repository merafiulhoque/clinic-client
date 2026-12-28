import Link from "next/link";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { CARD_ACCENTS, DOCTOR_MODULE_OPTIONS } from "@/shared/config/modules/owner_modules/doctor_modules";
import { APP_URLS } from "@/shared/config/constants/urls";


export default function DoctorModulePage() {
    return (
        <div className="relative isolate space-y-8 sm:space-y-10">

            {/* ===== Header & Back Navigation ===== */}
            <div className="flex flex-col gap-6 animate-fade-slide-up">

                <Link
                    href={APP_URLS.OWNER_DASHBOARD}
                    className={`group inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                    transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    ${
                        "border-border-control bg-surface-control text-muted-foreground hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                    }`}
                >
                    <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Dashboard
                </Link>

                <div className="flex flex-col gap-3">
                    {/* Owner · Modules badge */}
                    <div
                        className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 ${
                            "border-border bg-surface-tint"
                        }`}
                    >
                        <span className="relative flex h-1.5 w-1.5">
                            <span
                                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${
                                    "bg-accent-medium"
                                }`}
                            />
                            <span
                                className={`relative inline-flex h-1.5 w-1.5 rounded-full ${
                                    "bg-accent-medium"
                                }`}
                            />
                        </span>
                        <span
                            className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${
                                "text-accent-hover"
                            }`}
                        >
                            Owner · Modules
                        </span>
                    </div>

                    <div className="space-y-2">
                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
                            Doctor{" "}
                            <span
                                className={`bg-clip-text text-transparent ${
                                    "bg-gradient-to-r from-gradient-from to-gradient-to"
                                }`}
                            >
                                Management
                            </span>
                        </h1>
                        <p
                            className={`max-w-xl text-sm sm:text-base ${
                                "text-muted-foreground"
                            }`}
                        >
                            Handle doctor onboarding, scheduling, and assignments.
                        </p>
                    </div>
                </div>
            </div>

            {/* ===== Section Label ===== */}
            <div
                className={`flex items-end justify-between gap-4 border-b pb-3 animate-fade-slide-up ${
                    "border-border-subtle"
                }`}
                style={{ animationDelay: "0.1s" }}
            >
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-semibold tracking-tight">Quick actions</h2>
                    <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                            "border-border-control bg-surface-control text-muted-foreground"
                        }`}
                    >
                        {DOCTOR_MODULE_OPTIONS.length}
                    </span>
                </div>
                <span
                    className={`hidden sm:block text-[11px] ${
                        "text-zinc-500"
                    }`}
                >
                    Select a task to continue
                </span>
            </div>

            {/* ===== Actionable Task Grid ===== */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                {DOCTOR_MODULE_OPTIONS.map((option, i) => {
                    const Icon = option.icon;
                    const accentIndex = i % CARD_ACCENTS.length;

                    return (
                        <Link
                            key={option.title}
                            href={option.href}
                            data-module-accent={accentIndex}
                            style={{ animationDelay: `${0.15 + i * 0.05}s` }}
                            className={`group relative flex flex-col overflow-hidden rounded-2xl border p-6 text-left
                            transition-all duration-200 ease-out
                            hover:-translate-y-1 hover:shadow-lg
                            active:translate-y-0 active:scale-[0.99]
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                            animate-fade-slide-up
                            ${
                                "bg-surface border-border shadow-card hover:border-border-hover hover:shadow-card-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                            }`}
                        >
                            {/* Top accent line */}
                            <div
                                className="doctor-module-accent-line pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                            />

                            {/* Ghost index */}
                            <span
                                className="doctor-module-ghost-index pointer-events-none absolute right-4 top-2 select-none text-4xl sm:text-5xl font-bold leading-none"
                            >
                                {String(i + 1).padStart(2, "0")}
                            </span>

                            {/* Icon */}
                            <div
                                className="doctor-module-accent-icon relative mb-5 flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
                            >
                                <Icon className="h-5 w-5" />
                            </div>

                            <h3 className="relative mb-1.5 text-lg font-semibold tracking-tight">
                                {option.title}
                            </h3>

                            <p
                                className={`relative mb-6 flex-1 text-sm leading-relaxed ${
                                    "text-muted-foreground"
                                }`}
                            >
                                {option.description}
                            </p>

                            <div
                                className={`relative mt-auto flex items-center justify-between border-t pt-4 ${
                                    "border-border-muted"
                                }`}
                            >
                                <span
                                    className={`text-[10px] font-semibold uppercase tracking-[0.16em] ${
                                        "text-zinc-500"
                                    }`}
                                >
                                    Open
                                </span>
                                <span
                                    className="doctor-module-accent-action flex items-center text-sm font-medium"
                                >
                                    Proceed
                                    <ArrowRight className="ml-1 h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                                </span>
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}