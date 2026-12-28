"use client";
import { ArrowLeft, FileQuestion } from "lucide-react";

export default function NotFound() {
    return (
        <div
            className={`relative min-h-screen flex items-center justify-center p-4 overflow-hidden transition-colors duration-500 ${
                "bg-page-surface text-foreground"
            }`}
        >
            {/* ===== Background Decor ===== */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div
                    className={`absolute -top-32 -left-32 h-96 w-96 rounded-full blur-3xl opacity-30 ${
                        "bg-glow-primary"
                    }`}
                />
                <div
                    className={`absolute -bottom-32 -right-32 h-96 w-96 rounded-full blur-3xl opacity-25 ${
                        "bg-glow-secondary"
                    }`}
                />
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage: `linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)`,
                        backgroundSize: "40px 40px",
                    }}
                />
            </div>

            {/* ===== Card ===== */}
            <div
                className={`relative z-10 w-full max-w-md p-8 sm:p-10 rounded-2xl border shadow-xl backdrop-blur-sm text-center animate-fade-slide-up ${
                    "bg-surface-raised border-border shadow-card"
                }`}
            >
                {/* Big 404 */}
                <div className="relative mb-4">
                    <h1
                        className={`text-7xl sm:text-8xl font-black tracking-tighter leading-none bg-clip-text text-transparent ${
                            "bg-gradient-to-br from-gradient-from via-gradient-middle to-gradient-end"
                        }`}
                    >
                        404
                    </h1>
                    <div
                        className={`mx-auto mt-4 flex h-12 w-12 items-center justify-center rounded-full ring-2 ${
                            "bg-accent-soft-strong ring-accent-ring text-accent-medium"
                        }`}
                    >
                        <FileQuestion className="h-6 w-6" />
                    </div>
                </div>

                {/* Heading */}
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight mt-5">
                    Error: Page{" "}
                    <span
                        className={`bg-clip-text text-transparent ${
                            "bg-gradient-to-r from-gradient-from to-gradient-to"
                        }`}
                    >
                        Not Found
                    </span>
                </h2>

                {/* Subtext */}
                <p
                    className={`mt-3 text-sm leading-relaxed ${
                        "text-muted-foreground"
                    }`}
                >
                    *** If this is a proposed feature, it will be live soon
                </p>

                {/* Divider */}
                <div
                    className={`my-6 h-px w-16 mx-auto bg-gradient-to-r ${
                        "from-transparent via-gradient-line-50 to-transparent"
                    }`}
                />

                {/* Back to Home */}
                <button
                    onClick={() => history.back()}
                    className={`group inline-flex items-center justify-center gap-2 w-full sm:w-auto h-11 px-7 rounded-lg text-sm font-semibold
                    transition-all duration-200 ease-out
                    hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                    ${
                        "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
                    }`}
                >
                    <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
                    Back to Home
                </button>
            </div>
        </div>
    );
}