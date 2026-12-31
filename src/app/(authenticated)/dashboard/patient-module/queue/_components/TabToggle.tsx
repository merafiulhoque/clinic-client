// src/app/(authenticated)/dashboard/patient-module/queue/_components/TabToggle.tsx
"use client";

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
    return (
        <div
            className="inline-flex p-1 rounded-xl border bg-surface-control border-border"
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
                        focus-visible:ring-focus-ring focus-visible:ring-offset-focus-offset
                        ${
                            isActive
                                ? "bg-accent-selected text-accent-selected-foreground shadow-sm"
                                : "text-muted-foreground hover:text-accent-hover hover:bg-accent-tint"
                        }`}
                    >
                        {tab.label}
                        {typeof tab.count === "number" && (
                            <span
                                className={`inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold font-mono ${
                                    isActive
                                        ? "bg-background/20 text-accent-selected-foreground"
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