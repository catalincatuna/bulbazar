import React, { useState, useRef } from "react";
import clsx from "clsx";
import { Phone, PhoneOff } from "lucide-react";
import {SpeakingState} from "@bulbazar/libs";

export type CallState = "ready" | "starting" | "started" | "ended" | "noCredit";

export interface CallControlsProps {
    callState: CallState;
    speakingState?: SpeakingState;
    /** Called before start (e.g., enumerate devices). Optional. */
    onPreflightEnumerate?: () => Promise<void> | void;
    /** Start the call (will be called after preflight if provided). */
    onStart: () => Promise<void> | void;
    /** End the active call. */
    onEnd: () => void;
    className?: string;
}

export const CallControls: React.FC<CallControlsProps> = ({
                                                              callState,
                                                              speakingState = "neither_speaking",
                                                              onPreflightEnumerate,
                                                              onStart,
                                                              onEnd,
                                                              className,
                                                          }) => {
    const [isPressed, setIsPressed] = useState(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    const triggerAnimation = () => {
        // Clear any existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        setIsPressed(true);
        timeoutRef.current = setTimeout(() => {
            setIsPressed(false);
            timeoutRef.current = null;
        }, 100);
    };

    const handleStart = async () => {
        triggerAnimation();
        if (onPreflightEnumerate) await onPreflightEnumerate();
        await onStart();
    };

    const handleEnd = () => {
        triggerAnimation();
        onEnd();
    };

    const startingDots =
        callState === "starting" || true ? (
            <div className="flex items-center space-x-1">
                {[0, 1, 2].map((i) => (
                    <div
                        key={i}
                        className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"
                        style={{ animationDelay: `${i * 0.2}s` }}
                    />
                ))}
            </div>
        ) : null;

    const speakingDot =
        callState === "started" ? (
            <>
                {speakingState === "user_speaking" && (
                    <div className="w-4 h-4 bg-blue-500 rounded-full animate-bounce" />
                )}
                {speakingState === "assistant_speaking" && (
                    <div className="w-4 h-4 bg-green-500 rounded-full animate-bounce" />
                )}
                {speakingState === "neither_speaking" && (
                    <div className="w-4 h-4 bg-gray-500 rounded-full animate-bounce" />
                )}
            </>
        ) : null;

    return (
        <div className={clsx("flex justify-center h-[56px]", className)}>
            {/*{startingDots}*/}

            {callState === "noCredit" && (
                <button
                    type="button"
                    aria-label="No credit"
                    className="bg-gray-500 hover:bg-gray-600 text-white p-4 rounded-full shadow transition-transform duration-100 ease-in-out"
                    onClick={() => {}}
                >
                    <PhoneOff />
                </button>
            )}

            {(callState === "ready" || callState === "ended") && (
                <button
                    type="button"
                    aria-label="Start call"
                    className={clsx(
                        "bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow transition-transform duration-100 ease-in-out",
                        isPressed && "scale-95"
                    )}
                    onClick={handleStart}
                >
                    <Phone />
                </button>
            )}

            {['started', 'starting'].includes(callState) && (
                <>
                    <button
                        type="button"
                        aria-label="End call"
                        className={clsx(
                            "bg-red-500 hover:bg-red-600 text-white p-4 rounded-full shadow transition-transform duration-100 ease-in-out",
                            isPressed && "scale-95"
                        )}
                        onClick={handleEnd}
                    >
                        <PhoneOff />
                    </button>
                    {speakingDot}
                </>
            )}
        </div>
    );
};
