import React from "react";
import clsx from "clsx";

export type CallState = "ready" | "starting" | "started" | "ended" | "noCredit";

export interface StatusTitleProps {
    title: React.ReactNode;
    callState: CallState;
    className?: string;
    /** Override ring color classes per state if you want */
    colorForState?: Partial<Record<CallState, string>>;
}

const DEFAULT_COLORS: Record<CallState, string> = {
    ready: "bg-gray-400",
    ended: "bg-gray-400",
    starting: "bg-yellow-400",
    started: "bg-green-500",
    noCredit: "bg-gray-400",
};

export const CallTitle: React.FC<StatusTitleProps> = ({
                                                            title,
                                                            callState,
                                                            className,
                                                            colorForState,
                                                        }) => {
    const colorClass =
        colorForState?.[callState] ?? DEFAULT_COLORS[callState] ?? "bg-gray-400";

    return (
        <div className={clsx("flex items-center justify-center space-x-2 relative", className)}>
            <div className="relative">
                <div className={clsx("w-3 h-3 rounded-full transition-all duration-300", colorClass)} />
                {callState === "starting" && (
                    <span className="absolute top-[-6px] left-[-6px] w-6 h-6 rounded-full bg-yellow-300 animate-ping opacity-70" />
                )}
            </div>
            <h2 className="font-semibold text-lg text-neutral-800">
                {title}
            </h2>
        </div>
    );
};
