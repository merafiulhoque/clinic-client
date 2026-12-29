"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { Loader2, Eye, EyeOff, AlertCircle, LogIn, ArrowLeft } from "lucide-react";

import { userSigninSchema, UserSigninData } from "@/shared/types/schemas";
import { signingAction } from "@/actions/auth/signin";
import { showToast } from "@/shared/state-management/stores/toast-store";
import { APP_URLS } from "@/shared/config/constants/urls";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";

export default function SigningPage() {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const [showPassword, setShowPassword] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<UserSigninData>({
        resolver: zodResolver(userSigninSchema),
        defaultValues: {
            email: "me.rafiulhoque@gmail.com",
            password: "Rafiul@3110",
        },
    });

    const signinMutation = useMutation({
        mutationFn: async (data: UserSigninData) => {
            const result = await signingAction(data);
            if (!result.success) {
                throw new Error(result.message);
            }
            return result;
        },
        onSuccess: (data) => {
            showToast({
                text: data.message || "Signed in successfully.",
                bgColor: "bg-green-600",
            });
            window.location.href = APP_URLS.CLINIC_SELECTION;
        },
        onError: (error: Error) => {
            showToast({
                text: error.message || "Invalid credentials.",
                bgColor: "bg-red-600",
            });
        },
    });

    const onSubmit = (data: UserSigninData) => {
        signinMutation.mutate(data);
    };

    const isPending = signinMutation.isPending;

    return (
        <div
            className={`relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden transition-colors duration-500 ${
                "bg-background text-foreground"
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
                className={`relative z-10 w-full max-w-md p-8 sm:p-10 rounded-2xl shadow-xl backdrop-blur-sm animate-fade-slide-up transition-colors duration-300 ${
                    "bg-surface-raised border border-border shadow-card"
                }`}
            >
                {/* Header */}
                <div className="text-center space-y-3 mb-8">
                    <div className="flex justify-center">
                        <div
                            className={`p-3 rounded-full ${
                                "bg-accent-soft-strong ring-2 ring-accent-ring"
                            }`}
                        >
                            <LogIn
                                className={`h-7 w-7 ${
                                    "text-accent-medium"
                                }`}
                            />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">Sign In</h1>
                    <p
                        className={`text-sm ${
                            "text-muted-foreground"
                        }`}
                    >
                        Enter your email and password to access your account
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                    {/* Email */}
                    <div className="relative">
                        <input
                            {...register("email")}
                            id="email"
                            type="email"
                            placeholder=" "
                            disabled={isPending}
                            className={`peer flex h-12 w-full rounded-lg border-2 bg-transparent px-3 pt-5 pb-1 text-sm transition-all duration-200
                            focus:outline-none disabled:cursor-not-allowed disabled:opacity-50
                            ${
                                isDark
                                    ? `border-zinc-700 text-white placeholder:text-transparent
                                       hover:border-zinc-500
                                       focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30
                                       ${errors.email ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`
                                    : `border-zinc-300 text-black placeholder:text-transparent
                                       hover:border-amber-400
                                       focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30
                                       ${errors.email ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`
                            }`}
                        />
                        <label
                            htmlFor="email"
                            className={`absolute left-3 top-1.5 text-[11px] font-medium transition-all duration-200 pointer-events-none
                            peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal
                            peer-focus:top-1.5 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-medium
                            ${
                                isDark
                                    ? `text-zinc-500 peer-focus:text-emerald-400 peer-placeholder-shown:text-zinc-400
                                       ${errors.email ? "peer-focus:text-red-400" : ""}`
                                    : `text-zinc-500 peer-focus:text-indigo-600 peer-placeholder-shown:text-zinc-500
                                       ${errors.email ? "peer-focus:text-red-500" : ""}`
                            }`}
                        >
                            Email
                        </label>
                    </div>
                    {errors.email && (
                        <p className="flex items-center gap-1.5 text-sm font-medium text-red-500 animate-fade-slide-up">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            {errors.email.message}
                        </p>
                    )}

                    {/* Forgot Password link — above password input, right-aligned */}
                    <div className="flex justify-end -mb-1">
                        <Link
                            href={APP_URLS.PASSWORD_RESET_LINK}
                            className={`text-xs font-medium transition-colors underline-offset-4 hover:underline ${
                                "text-muted-foreground hover:text-accent-hover"
                            }`}
                        >
                            Forgot password?
                        </Link>
                    </div>

                    {/* Password */}
                    <div className="relative">
                        <input
                            {...register("password")}
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder=" "
                            disabled={isPending}
                            className={`peer flex h-12 w-full rounded-lg border-2 bg-transparent px-3 pr-11 pt-5 pb-1 text-sm transition-all duration-200
                            focus:outline-none disabled:cursor-not-allowed disabled:opacity-50
                            ${
                                isDark
                                    ? `border-zinc-700 text-white placeholder:text-transparent
                                       hover:border-zinc-500
                                       focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30
                                       ${errors.password ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`
                                    : `border-zinc-300 text-black placeholder:text-transparent
                                       hover:border-amber-400
                                       focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30
                                       ${errors.password ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`
                            }`}
                        />
                        <label
                            htmlFor="password"
                            className={`absolute left-3 top-1.5 text-[11px] font-medium transition-all duration-200 pointer-events-none
                            peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal
                            peer-focus:top-1.5 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-medium
                            ${
                                isDark
                                    ? `text-zinc-500 peer-focus:text-emerald-400 peer-placeholder-shown:text-zinc-400
                                       ${errors.password ? "peer-focus:text-red-400" : ""}`
                                    : `text-zinc-500 peer-focus:text-indigo-600 peer-placeholder-shown:text-zinc-500
                                       ${errors.password ? "peer-focus:text-red-500" : ""}`
                            }`}
                        >
                            Password
                        </label>

                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            disabled={isPending}
                            tabIndex={-1}
                            className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md transition-colors disabled:opacity-50
                            ${
                                "text-foreground-tertiary hover:text-accent hover:bg-accent-hover-surface"
                            }`}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                            {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                            ) : (
                                <Eye className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                    {errors.password && (
                        <p className="flex items-center gap-1.5 text-sm font-medium text-red-500 animate-fade-slide-up">
                            <AlertCircle className="h-4 w-4 shrink-0" />
                            {errors.password.message}
                        </p>
                    )}

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={isPending}
                        className={`group inline-flex w-full items-center justify-center gap-2 h-11 rounded-lg text-sm font-semibold
                        transition-all duration-200 ease-out
                        hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0
                        ${
                            "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
                        }`}
                    >
                        {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : null}
                        Sign In
                    </button>
                </form>

                {/* Footer — Sign up link */}
                <div className="text-center text-sm mt-6">
                    <span className="text-muted-foreground">
                        Don&apos;t have an account?{" "}
                    </span>
                    <Link
                        href={APP_URLS.SIGN_UP}
                        className={`font-semibold transition-colors underline-offset-4 hover:underline ${
                            "text-accent hover:text-accent-hover-medium"
                        }`}
                    >
                        Create account
                    </Link>
                </div>
            </div>

            {/* ===== Back to Home ===== */}
            <div
                className="relative z-10 mt-6 animate-fade-slide-up"
                style={{ animationDelay: "0.2s" }}
            >
                <Link
                    href={APP_URLS.HOME}
                    className={`group inline-flex items-center gap-2 text-sm transition-colors underline-offset-4 hover:underline ${
                        "text-muted-foreground hover:text-accent-hover"
                    }`}
                >
                    <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
                    Back to home
                </Link>
            </div>
        </div>
    );
}