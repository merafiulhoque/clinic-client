"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
    ShieldCheck,
    X,
    Clock,
    AlertCircle,
    Loader2,
    CheckCircle2,
} from "lucide-react";

import { AppointmentOtpResponse, ViewAppointments } from "@/shared/types";
import { showToast } from "@/shared/state-management/stores/toast-store";
import { verifyAppointmentOtpAction } from "@/actions/appointments/appointmentOTP";

interface AppointmentOtpModalProps {
    otpData: AppointmentOtpResponse;
    phone: string;
    isDark: boolean;
    onClose: () => void;
    onVerified: (appointments: ViewAppointments[]) => void;
}

const OTP_LENGTH = 6;

export function AppointmentOtpModal({
    otpData,
    phone,
    isDark,
    onClose,
    onVerified,
}: AppointmentOtpModalProps) {
    const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
    const [secondsLeft, setSecondsLeft] = useState(otpData.validFor * 60);

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    const otp = digits.join("");
    const isExpired = secondsLeft === 0;
    const isComplete = otp.length === OTP_LENGTH;

    // Countdown timer
    useEffect(() => {
        if (secondsLeft <= 0) return;
        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(timer);
    }, [secondsLeft]);

    // Autofocus first empty box on mount
    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    // Escape key close
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !verifyOtpMutation.isPending) onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const verifyOtpMutation = useMutation({
        mutationFn: () =>
            verifyAppointmentOtpAction({
                uuid: otpData.uuid,
                otp,
            }),
        onSuccess: (appointments) => {
            showToast({
                text: "OTP verified successfully",
                bgColor: "bg-emerald-600",
            });
            onVerified(appointments);
        },
        onError: (err: Error) => {
            showToast({
                text: err.message || "Invalid or expired OTP",
                bgColor: "bg-red-600",
            });
        },
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isComplete || isExpired || verifyOtpMutation.isPending) return;
        verifyOtpMutation.mutate();
    };

    // --- 6-box input handlers ---
    const setDigitAt = (index: number, value: string) => {
        setDigits((prev) => {
            const next = [...prev];
            next[index] = value;
            return next;
        });
    };

    const handleChange = (index: number, raw: string) => {
        const digit = raw.replace(/\D/g, "").slice(-1);
        if (!digit) {
            setDigitAt(index, "");
            return;
        }
        setDigitAt(index, digit);
        // Auto-advance
        if (index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (
        index: number,
        e: React.KeyboardEvent<HTMLInputElement>
    ) => {
        if (e.key === "Backspace") {
            if (digits[index]) {
                setDigitAt(index, "");
            } else if (index > 0) {
                setDigitAt(index - 1, "");
                inputRefs.current[index - 1]?.focus();
            }
            e.preventDefault();
        } else if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
            e.preventDefault();
        } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
            inputRefs.current[index + 1]?.focus();
            e.preventDefault();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
        if (!pasted) return;
        const next = Array(OTP_LENGTH).fill("");
        for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
        setDigits(next);
        // Focus the last filled box
        const lastIdx = Math.min(pasted.length, OTP_LENGTH) - 1;
        inputRefs.current[lastIdx]?.focus();
    };

    const minutes = Math.floor(secondsLeft / 60);
    const seconds = String(secondsLeft % 60).padStart(2, "0");

    // ===== Backdrop click =====
    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget && !verifyOtpMutation.isPending) {
            onClose();
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in"
            onClick={handleBackdropClick}
            role="dialog"
            aria-modal="true"
            aria-labelledby="otp-modal-title"
        >
            <div
                className={`relative w-full max-w-md rounded-2xl border shadow-2xl p-6 sm:p-7 animate-fade-slide-up transition-colors duration-300 ${
                    "bg-surface-solid border-border shadow-card-hover text-foreground"
                }`}
            >
                {/* ===== Header ===== */}
                <div
                    className={`flex items-start justify-between gap-3 border-b pb-4 mb-5 ${
                        "border-border-subtle"
                    }`}
                >
                    <div className="flex items-start gap-3">
                        <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1 ${
                                "bg-accent-soft ring-accent-border text-accent"
                            }`}
                        >
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                            <h2 id="otp-modal-title" className="text-lg font-bold tracking-tight">
                                Verify OTP
                            </h2>
                            <p
                                className={`text-xs mt-0.5 truncate ${
                                    "text-muted-foreground"
                                }`}
                            >
                                Enter the 6-digit code sent to{" "}
                                <span className="font-semibold">{phone}</span>
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={verifyOtpMutation.isPending}
                        aria-label="Close modal"
                        className={`p-2 rounded-lg transition-colors shrink-0 disabled:opacity-50 ${
                            "text-foreground-tertiary hover:text-accent-hover hover:bg-accent-soft"
                        }`}
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* ===== Form ===== */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Label + timer row */}
                    <div className="flex items-center justify-between">
                        <label
                            htmlFor="otp-box-0"
                            className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${
                                "text-foreground-tertiary"
                            }`}
                        >
                            6-Digit OTP
                        </label>
                        <span
                            className={`inline-flex items-center gap-1 font-mono text-xs font-semibold ${
                                isExpired
                                    ? "text-red-500"
                                    : "text-warning"
                            }`}
                        >
                            <Clock className="h-3.5 w-3.5" />
                            {isExpired ? "Expired" : `${minutes}:${seconds}`}
                        </span>
                    </div>

                    {/* 6-box input */}
                    <div className="flex items-center justify-between gap-2 sm:gap-2.5">
                        {digits.map((digit, i) => (
                            <input
                                key={i}
                                ref={(el) => {
                                    inputRefs.current[i] = el;
                                }}
                                id={`otp-box-${i}`}
                                type="text"
                                inputMode="numeric"
                                autoComplete={i === 0 ? "one-time-code" : "off"}
                                maxLength={1}
                                value={digit}
                                disabled={verifyOtpMutation.isPending || isExpired}
                                onChange={(e) => handleChange(i, e.target.value)}
                                onKeyDown={(e) => handleKeyDown(i, e)}
                                onPaste={handlePaste}
                                onFocus={(e) => e.target.select()}
                                className={`w-full aspect-square max-w-[52px] rounded-lg border-2 text-center font-mono text-lg font-bold transition-all duration-150
                                focus:outline-none disabled:cursor-not-allowed disabled:opacity-50
                                ${
                                    isDark
                                        ? `bg-zinc-900/60 text-white
                                           ${
                                               digit
                                                   ? "border-emerald-400/60 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30"
                                                   : "border-zinc-700 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30"
                                           }`
                                        : `bg-white text-black
                                           ${
                                               digit
                                                   ? "border-indigo-400/60 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                                                   : "border-zinc-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30"
                                           }`
                                }`}
                                aria-label={`OTP digit ${i + 1}`}
                            />
                        ))}
                    </div>

                    {isExpired && (
                        <p className="flex items-center gap-1.5 text-xs font-medium text-red-500 animate-fade-slide-up">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                            OTP expired. Close this modal and request a new one.
                        </p>
                    )}

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={
                            !isComplete || isExpired || verifyOtpMutation.isPending
                        }
                        className={`w-full inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg text-sm font-semibold
                        transition-all duration-200 ease-out
                        hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        disabled:pointer-events-none disabled:opacity-50 disabled:translate-y-0
                        ${
                            "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-action-offset"
                        }`}
                    >
                        {verifyOtpMutation.isPending ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                Verifying...
                            </>
                        ) : (
                            <>
                                <CheckCircle2 className="h-4 w-4" />
                                Verify OTP
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}