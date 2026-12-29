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
                "bg-surface border-border"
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
                                ? isDark ? "bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 text-accent-selected-foreground ring-1 ring-emerald-500/30 shadow-sm focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset" : "bg-indigo-600 text-accent-selected-foreground shadow-sm focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
                                : "text-muted-foreground hover:text-accent-hover hover:bg-accent-soft focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset"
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
                                        : "bg-surface-inset text-muted-foreground"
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