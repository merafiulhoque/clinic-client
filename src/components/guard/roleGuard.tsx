// src/components/guards/RoleGuard.tsx
"use client";

import { useRoleGuard } from "@/shared/state-management/hooks/useRoleGuard";
import { EmptyState } from "@/components/re-usables/EmptyState";

export function RoleGuard({ children }: { children: React.ReactNode }) {
    const { authorized } = useRoleGuard();

    if (!authorized) {
        return (
            <EmptyState
                variant="error"
                title="Access denied"
                message="You don&apos;t have permission to view this page."
            />
        );
    }

    return <>{children}</>;
}