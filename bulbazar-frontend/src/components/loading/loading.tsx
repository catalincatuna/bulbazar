import React, { useEffect, useMemo, useRef, useState } from "react";

export type RollingLoadingProps = {
    /** Strings or objects with optional per-item ms */
    messages: Array<string | { text: string; ms?: number }>;
    /** Default time each item stays current */
    perMessageMs?: number;
    /** How many rows are visible at once */
    visibleCount?: number;
    /** Row height in px */
    rowHeight?: number;
    /** Pause/resume without unmounting */
    running?: boolean;
    /** Loop the list indefinitely */
    loop?: boolean;
    /** When the last item finishes (ignored if loop=true) */
    onComplete?: () => void;
    /** Show a check icon for completed rows */
    showChecks?: boolean;
    /** Start with 1 row tall and grow to visibleCount */
    growFromOne?: boolean;
    /** Animate the very first appearance by sliding down from a negative offset */
    introSlideIn?: boolean;
    /** How many pixels above to start the list (e.g., 200) */
    introOffsetPx?: number;
    /** Intro animation duration in ms */
    introDurationMs?: number;
    /** Intro animation delay in ms */
    introDelayMs?: number;
    className?: string;
};

/**
 * Ultra-simple rolling list: always renders the full list once, then moves
 * a translateY window over it. No framer-motion, no dynamic mounting.
 *
 * Sequence with visibleCount=3:
 * 1         -> shows [0]
 * 1 2       -> shows [0,1]
 * 1 2 3     -> shows [0,1,2]
 * 2 3 4     -> shows [1,2,3]
 * 3 4 5     -> shows [2,3,4]
 * 4 5 6     -> shows [3,4,5]
 * 6         -> shows [5] (at the end)
 */
export default function RollingLoading({
                                           messages,
                                           perMessageMs = 4000,
                                           visibleCount = 3,
                                           rowHeight = 32,
                                           running = true,
                                           loop = false,
                                           onComplete,
                                           showChecks = true,
                                           growFromOne = true,
                                           introSlideIn = true,
                                           introOffsetPx,
                                           introDurationMs = 500,
                                           introDelayMs = 50,
                                           className,
                                       }: RollingLoadingProps) {
    const normalized = useMemo(
        () =>
            messages.map((m) =>
                typeof m === "string" ? { text: m, ms: perMessageMs } : { text: m.text, ms: m.ms ?? perMessageMs }
            ),
        [messages, perMessageMs]
    );

    const [idx, setIdx] = useState(0); // current index (0..last)
    const idxRef = useRef(0);
    idxRef.current = idx;

    // Reset when message list changes
    useEffect(() => setIdx(0), [normalized.length]);

    // Tick forward using a per-item timeout
    useEffect(() => {
        if (!running || normalized.length === 0) return;
        const last = normalized.length - 1;
        const delay = normalized[Math.min(idxRef.current, last)].ms!;

        const t = window.setTimeout(() => {
            setIdx((prev) => {
                if (prev < last) return prev + 1;
                if (loop) return 0;
                onComplete?.();
                return prev; // stay on last
            });
        }, delay);

        return () => window.clearTimeout(t);
    }, [normalized, running, loop, onComplete, idx]);

    // Calculate the start index of the visible window
    const filled = Math.min(idx + 1, normalized.length); // how many items should be visible (grows until visibleCount)
    const windowStart = Math.max(0, filled - visibleCount);
    const visibleNow = growFromOne ? Math.max(1, Math.min(visibleCount, filled)) : Math.max(1, Math.min(visibleCount, normalized.length));
    const containerH = rowHeight * visibleNow;
    const translateY = windowStart * rowHeight;

    // --- Intro slide-in state ---
    const [introExtra, setIntroExtra] = useState<number>(introSlideIn ? (introOffsetPx ?? Math.round(rowHeight * (growFromOne ? 2 : visibleCount))) : 0);
    const [introPhase, setIntroPhase] = useState<boolean>(!!introSlideIn);

    useEffect(() => {
        if (!introSlideIn) return;
        const t0 = window.setTimeout(() => setIntroExtra(0), introDelayMs);
        const t1 = window.setTimeout(() => setIntroPhase(false), introDelayMs + introDurationMs);
        return () => { window.clearTimeout(t0); window.clearTimeout(t1); };
    }, [introSlideIn, introDelayMs, introDurationMs]);

    return (
        <div className={"w-full max-w-2xl mx-auto " + (className ?? "")}>
            <div className="rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="9" className="opacity-25"/>
                        <path d="M21 12a9 9 0 0 1-9 9"/>
                    </svg>
                    <h3 className="text-xl font-semibold">Working on it…</h3>
                </div>
                <div
                    className="relative overflow-hidden"
                    style={{height: containerH, transition: 'height 300ms ease'}}
                    aria-live="polite"
                >
                    <ul
                        className="will-change-transform transition-transform ease-out"
                        style={{
                            transform: `translateY(-${translateY + introExtra}px)`,
                            transitionDuration: `${introPhase ? introDurationMs : 500}ms`,
                        }}
                    >
                        {normalized.map((item, i) => {
                            const isCompleted = i < idx;
                            const isCurrent = i === idx;
                            const muted = i > idx;
                            return (
                                <li
                                    key={`${i}-${item.text}`}
                                    className="flex items-center gap-2 pr-2"
                                    style={{height: rowHeight}}
                                >
                                    {showChecks && (
                                        <span className="inline-flex h-5 w-5 items-center justify-center">
                      {isCompleted ? (
                          <svg
                              viewBox="0 0 24 24"
                              className="h-4 w-4 text-emerald-600"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                          >
                              <path d="M20 6L9 17l-5-5"/>
                          </svg>
                      ) : (
                          <span className="block h-3 w-3 rounded-full bg-muted"/>
                      )}
                    </span>
                                    )}

                                    <span
                                        className={[
                                            "truncate",
                                            isCurrent ? "font-medium" : muted ? "text-muted-foreground" : "",
                                        ].join(" ")}
                                        title={item.text}
                                    >
                    {item.text}
                  </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </div>
    );
}
