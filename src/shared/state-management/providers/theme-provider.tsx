"use client";

import { useEffect } from "react";
import { useThemeStore } from "@/shared/state-management/stores/theme-store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const theme = useThemeStore((state) => state.theme);

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    return <>{children}</>;
}