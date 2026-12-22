"use client";

import React from "react";

/**
 * Wraps matched portions of `text` with a `<mark>` element (styled inline).
 * Case-insensitive, matches all occurrences.
 *
 * Returns the original string if `query` is empty or no match is found.
 */
export function highlight(text: string, query: string, isDark: boolean): React.ReactNode {
    const q = query.trim();
    if (!q) return text;

    // Escape regex special chars so the query can't break RegExp
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(`(${escaped})`, "gi");

    const parts = text.split(regex);

    return parts.map((part, i) => {
        // split() with capture group: odd indices are matched portions
        const isMatch = i % 2 === 1;
        if (!isMatch) return <React.Fragment key={i}>{part}</React.Fragment>;
        return (
            <mark
                key={i}
                className={`rounded px-0.5 ${
                    isDark
                        ? "bg-amber-400/30 text-amber-100"
                        : "bg-amber-200 text-black"
                }`}
            >
                {part}
            </mark>
        );
    });
}