"use client";

import { useThemeStore } from "@/shared/state-management/stores/theme-store";

export interface TabToggleItem {
    key: string;
    label: string;
    count?: number;
}

interface TabToggleProps {
    tabs: TabToggleItem[];
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export function TabToggle({ tabs, activeTab, onTabChange }: TabToggleProps) {
    const { theme } = useThemeStore();
    const isDark = theme === "dark";

    return (
        <div
            className={`inline-flex p-1 rounded-xl border ${
                isDark
                    ? "bg-zinc-900/60 border-emerald-500/20"
                    : "bg-white border-amber-200"
            }`}
            role="tablist"
            aria-label="Appointment views"
        >
            {tabs.map((tab) => {
                const isActive = tab.key === activeTab;
                return (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onTabChange(tab.key)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold
                        transition-all duration-200 ease-out
                        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2
                        ${
                            isActive
                                ? isDark
                                    ? "bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 text-emerald-300 ring-1 ring-emerald-500/30 shadow-sm focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                                    : "bg-indigo-600 text-white shadow-sm focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
                                : isDark
                                ? "text-zinc-400 hover:text-emerald-300 hover:bg-emerald-500/10 focus-visible:ring-emerald-400 focus-visible:ring-offset-black"
                                : "text-zinc-600 hover:text-indigo-600 hover:bg-indigo-50 focus-visible:ring-indigo-500 focus-visible:ring-offset-[#fdfcfb]"
                        }`}
                    >
                        {tab.label}
                        {typeof tab.count === "number" && (
                            <span
                                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold font-mono ${
                                    isActive
                                        ? isDark
                                            ? "bg-emerald-500/30 text-emerald-100"
                                            : "bg-white/20 text-white"
                                        : isDark
                                        ? "bg-zinc-800 text-zinc-400"
                                        : "bg-zinc-100 text-zinc-600"
                                }`}
                            >
                                {tab.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}