"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
    ArrowLeft,
    Search,
    Stethoscope,
    MapPin,
    Building2,
    AlertCircle,
    ArrowRight,
} from "lucide-react";

import { searchDoctorsAction } from "@/actions/public/searchDoctors";
import {
    PublicDoctorSearchData,
    SearchFormData,
    searchFormSchema,
} from "@/shared/types/schemas";
import { APP_URLS } from "@/shared/config/constants/urls";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";
import FullScreenLoader from "@/components/ui/Loader";

export default function PublicDoctorSearchPage() {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    const [searchParams, setSearchParams] = useState<PublicDoctorSearchData | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<SearchFormData>({
        resolver: zodResolver(searchFormSchema),
        defaultValues: {
            clinicName: "",
            doctorName: "",
            location: "",
            specialization: "",
        },
    });

    const {
        data: doctors,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["public-doctors", searchParams],
        queryFn: () => searchDoctorsAction(searchParams!),
        enabled: searchParams !== null,
    });

    const onSubmit = (data: SearchFormData) => {
        const cleanedData = Object.fromEntries(
            Object.entries(data).filter(
                (entry) => entry[1] !== "" && entry[1] !== undefined
            )
        ) as SearchFormData;

        setSearchParams({ ...cleanedData, page: 1, limit: 20 });
    };

    // Shared input/label helpers (floating)
    const inputClass = (hasError?: boolean) =>
        `peer flex h-12 w-full rounded-lg border-2 bg-transparent px-3 pt-5 pb-1 text-sm transition-all duration-200
        focus:outline-none
        ${
            isDark
                ? `border-zinc-700 text-white placeholder:text-transparent
                   hover:border-zinc-500
                   focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/30
                   ${hasError ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`
                : `border-zinc-300 text-black placeholder:text-transparent
                   hover:border-amber-400
                   focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30
                   ${hasError ? "border-red-500 focus:border-red-500 focus:ring-red-500/30" : ""}`
        }`;

    const labelClass = (hasError?: boolean) =>
        `absolute left-3 top-1.5 text-[11px] font-medium transition-all duration-200 pointer-events-none
        peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal
        peer-focus:top-1.5 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-medium
        ${
            isDark
                ? `text-zinc-500 peer-focus:text-emerald-400 peer-placeholder-shown:text-zinc-400
                   ${hasError ? "peer-focus:text-red-400" : ""}`
                : `text-zinc-500 peer-focus:text-indigo-600 peer-placeholder-shown:text-zinc-500
                   ${hasError ? "peer-focus:text-red-500" : ""}`
        }`;

    return (
        <div
            className={`relative min-h-screen transition-colors duration-500 ${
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

            {/* ===== Content ===== */}
            <div className="relative z-10 max-w-5xl mx-auto px-4 py-8 sm:py-10 space-y-6">

                {/* Back + Header */}
                <div className="space-y-4 animate-fade-slide-up">
                    <Link
                        href={APP_URLS.HOME}
                        className={`group inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium
                        transition-all duration-200
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            "border-border-control bg-surface-control text-muted-foreground hover:border-border-hover-solid hover:bg-accent-soft hover:text-accent-hover focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                        }`}
                    >
                        <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
                        Back to Home
                    </Link>

                    <div className="flex items-center gap-4">
                        <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ring-1 ${
                                "bg-accent-soft ring-accent-border text-accent"
                            }`}
                        >
                            <Stethoscope className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
                                Find a{" "}
                                <span
                                    className={`bg-clip-text text-transparent ${
                                        "bg-gradient-to-r from-gradient-from to-gradient-to"
                                    }`}
                                >
                                    Doctor
                                </span>
                            </h1>
                            <p className={`text-sm mt-1 text-muted-foreground`}>
                                Search by name, specialization, clinic, or location.
                            </p>
                        </div>
                    </div>
                </div>

                {/* ===== Search Form ===== */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className={`rounded-2xl border shadow-xl p-5 sm:p-6 animate-fade-slide-up ${
                        "bg-surface border-border shadow-card"
                    }`}
                    style={{ animationDelay: "0.05s" }}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Doctor Name */}
                        <div>
                            <div className="relative">
                                <input
                                    type="text"
                                    {...register("doctorName")}
                                    id="doctorName"
                                    placeholder=" "
                                    className={inputClass(!!errors.doctorName)}
                                />
                                <label htmlFor="doctorName" className={labelClass(!!errors.doctorName)}>
                                    Doctor Name
                                </label>
                            </div>
                            {errors.doctorName ? (
                                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-500">
                                    <AlertCircle className="h-3 w-3 shrink-0" />
                                    {errors.doctorName.message}
                                </p>
                            ) : (
                                <p className="mt-1.5 text-[10px] text-zinc-500">
                                    e.g. Smith
                                </p>
                            )}
                        </div>

                        {/* Specialization */}
                        <div>
                            <div className="relative">
                                <input
                                    type="text"
                                    {...register("specialization")}
                                    id="specialization"
                                    placeholder=" "
                                    className={inputClass(!!errors.specialization)}
                                />
                                <label htmlFor="specialization" className={labelClass(!!errors.specialization)}>
                                    Specialization
                                </label>
                            </div>
                            {errors.specialization ? (
                                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-500">
                                    <AlertCircle className="h-3 w-3 shrink-0" />
                                    {errors.specialization.message}
                                </p>
                            ) : (
                                <p className="mt-1.5 text-[10px] text-zinc-500">
                                    e.g. Cardiologist
                                </p>
                            )}
                        </div>

                        {/* Clinic Name */}
                        <div>
                            <div className="relative">
                                <input
                                    type="text"
                                    {...register("clinicName")}
                                    id="clinicName"
                                    placeholder=" "
                                    className={inputClass(!!errors.clinicName)}
                                />
                                <label htmlFor="clinicName" className={labelClass(!!errors.clinicName)}>
                                    Clinic Name
                                </label>
                            </div>
                            {errors.clinicName ? (
                                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-500">
                                    <AlertCircle className="h-3 w-3 shrink-0" />
                                    {errors.clinicName.message}
                                </p>
                            ) : (
                                <p className="mt-1.5 text-[10px] text-zinc-500">
                                    e.g. City Care
                                </p>
                            )}
                        </div>

                        {/* Location */}
                        <div>
                            <div className="relative">
                                <input
                                    type="text"
                                    {...register("location")}
                                    id="location"
                                    placeholder=" "
                                    className={inputClass(!!errors.location)}
                                />
                                <label htmlFor="location" className={labelClass(!!errors.location)}>
                                    Location
                                </label>
                            </div>
                            {errors.location ? (
                                <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-500">
                                    <AlertCircle className="h-3 w-3 shrink-0" />
                                    {errors.location.message}
                                </p>
                            ) : (
                                <p className="mt-1.5 text-[10px] text-zinc-500">
                                    e.g. New York
                                </p>
                            )}
                        </div>
                    </div>

                    <div
                        className={`flex justify-end pt-5 mt-5 border-t ${
                            "border-border-subtle"
                        }`}
                    >
                        <button
                            type="submit"
                            className={`inline-flex items-center justify-center gap-2 h-11 px-7 rounded-lg text-sm font-semibold
                            transition-all duration-200 ease-out
                            hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]
                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                            ${
                                "bg-action text-action-foreground hover:bg-action-hover focus-visible:ring-action-ring focus-visible:ring-offset-focus-offset"
                            }`}
                        >
                            <Search className="w-4 h-4" />
                            Search
                        </button>
                    </div>
                </form>

                {/* ===== Results ===== */}
                <div className="flex flex-col gap-5">
                    {searchParams === null ? (
                        <div
                            className={`max-w-lg mx-auto mt-4 p-8 rounded-2xl border text-center shadow-lg animate-fade-slide-up ${
                                "bg-surface border-border shadow-card"
                            }`}
                        >
                            <div
                                className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                                    "bg-accent-soft-strong ring-2 ring-accent-ring text-accent-medium"
                                }`}
                            >
                                <Search className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">Ready to search</h3>
                            <p className={`text-sm text-muted-foreground`}>
                                Enter any filters above or click Search to view all available doctors.
                            </p>
                        </div>
                    ) : isLoading ? (
                        <FullScreenLoader message="Searching for doctors..." />
                    ) : isError ? (
                        <div
                            className={`p-6 rounded-2xl border text-center animate-fade-slide-up ${
                                "bg-danger-surface border-danger-border text-danger"
                            }`}
                        >
                            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-80" />
                            <h3 className="font-semibold">Failed to search</h3>
                            <p className="text-sm mt-1 opacity-90">
                                {error instanceof Error ? error.message : "Failed to fetch"}
                            </p>
                        </div>
                    ) : !doctors || doctors.length === 0 ? (
                        <div
                            className={`max-w-lg mx-auto mt-4 p-8 rounded-2xl border text-center shadow-lg animate-fade-slide-up ${
                                "bg-surface border-border shadow-card"
                            }`}
                        >
                            <div
                                className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                                    "bg-accent-soft-strong ring-2 ring-accent-ring text-accent-medium"
                                }`}
                            >
                                <Search className="w-8 h-8" />
                            </div>
                            <h3 className="text-lg font-semibold mb-2">No doctors found</h3>
                            <p className={`text-sm text-muted-foreground`}>
                                No doctors found matching your criteria.
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-5">
                            {doctors.map((doctor, index) => (
                                <div
                                    key={doctor.doctorId}
                                    style={{ animationDelay: `${index * 50}ms` }}
                                    className={`rounded-2xl border shadow-sm p-5 sm:p-6 flex flex-col gap-5 animate-fade-slide-up
                                    transition-all duration-200 hover:shadow-lg
                                    ${
                                        "bg-surface border-border shadow-card hover:border-border-hover-soft"
                                    }`}
                                >
                                    {/* Doctor header */}
                                    <div
                                        className={`flex flex-col gap-2 border-b pb-4 ${
                                            "border-border-subtle"
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div
                                                className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                                                    "bg-accent-soft text-accent-medium ring-1 ring-accent-border"
                                                }`}
                                            >
                                                <Stethoscope className="w-5 h-5" />
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <h2 className="text-lg sm:text-xl font-bold leading-tight truncate">
                                                    {doctor.doctorName}
                                                </h2>
                                                <span
                                                    className={`inline-block mt-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ring-1 ${
                                                        "bg-accent-soft text-accent-hover ring-accent-border"
                                                    }`}
                                                >
                                                    {doctor.doctorSpecialization || "General"}
                                                </span>
                                            </div>
                                        </div>
                                        <p
                                            className={`text-xs ${
                                                "text-muted-foreground"
                                            }`}
                                        >
                                            {doctor.doctorQualification}
                                            {doctor.doctorAdditionalQualification
                                                ? ` | ${doctor.doctorAdditionalQualification}`
                                                : ""}
                                        </p>
                                    </div>

                                    {/* Clinics */}
                                    <div className="flex flex-col gap-3">
                                        <h3
                                            className={`text-[11px] font-semibold uppercase tracking-wider ${
                                                "text-muted-foreground"
                                            }`}
                                        >
                                            Available at Clinics
                                        </h3>
                                        {doctor.doctorClinics.length === 0 ? (
                                            <span className="text-sm text-zinc-500">
                                                No clinics assigned yet.
                                            </span>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                {doctor.doctorClinics.map((clinic) => (
                                                    <div
                                                        key={clinic.doctorClinicId}
                                                        className={`p-4 rounded-xl border flex flex-col gap-3 transition-colors ${
                                                            "bg-surface-card-subtle border-border-neutral-subtle hover:border-border-hover-muted hover:bg-accent-tint"
                                                        }`}
                                                    >
                                                        <div className="flex flex-col gap-1.5">
                                                            <div className="flex items-center gap-1.5">
                                                                <Building2
                                                                    className={`w-3.5 h-3.5 shrink-0 ${
                                                                        "text-accent-medium"
                                                                    }`}
                                                                />
                                                                <span className="font-semibold text-sm truncate">
                                                                    {clinic.clinicName}
                                                                </span>
                                                            </div>
                                                            <div
                                                                className={`flex items-center text-xs gap-1.5 ${
                                                                    "text-foreground-tertiary"
                                                                }`}
                                                            >
                                                                <MapPin className="w-3 h-3 shrink-0" />
                                                                <span className="truncate">
                                                                    {clinic.clinicLocation}
                                                                </span>
                                                            </div>
                                                            <span
                                                                className={`text-sm font-bold mt-1 ${
                                                                    isDark
                                                                        ? "text-amber-300"
                                                                        : "text-indigo-600"
                                                                }`}
                                                            >
                                                                ₹{clinic.fees}
                                                            </span>
                                                        </div>

                                                        <Link
                                                            href={APP_URLS.BOOK_APPOINTMENT(
                                                                clinic.doctorClinicId
                                                            )}
                                                            className={`group inline-flex items-center justify-center gap-1.5 w-full h-9 px-3 rounded-lg text-xs font-semibold border
                                                            transition-all duration-200 active:scale-[0.98]
                                                            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                                                            ${
                                                                "border-border-accent-strong text-accent-hover hover:bg-accent-soft hover:border-border-hover-solid focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                                                            }`}
                                                        >
                                                            View Schedule & Book
                                                            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                                                        </Link>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}