import React from "react";
import clsx from "clsx";

export type CallState = "ready" | "starting" | "started" | "ended" | "noCredit";

export interface PropertyAvatarStatusProps {
    src?: string | null;
    placeholderSrc?: string;
    alt?: string;
    /** Pass either callState or isActive; active => green border */
    callState?: CallState;
    isActive?: boolean;

    /** Tailwind class overrides */
    outerClassName?: string;      // container (border circle)
    innerImgClassName?: string;   // img
    activeBorderClass?: string;   // default "border-green-500"
    inactiveBorderClass?: string; // default "border-gray-400"
}

/** Rounded avatar with a status border (green when active). */
export const PropertyAvatarStatus: React.FC<PropertyAvatarStatusProps> = ({
                                                                              src,
                                                                              placeholderSrc,
                                                                              alt = "Thumbnail",
                                                                              callState,
                                                                              isActive,
                                                                              outerClassName = "w-22 h-22",       // keep your custom sizes
                                                                              innerImgClassName = "w-20 h-20",
                                                                              activeBorderClass = "border-green-500",
                                                                              inactiveBorderClass = "border-gray-400",
                                                                          }) => {
    const active = typeof isActive === "boolean" ? isActive : callState === "started";

    return (
        <div className="flex justify-center">
            <div
                className={clsx(
                    "rounded-full border-[3px] flex items-center justify-center",
                    active ? activeBorderClass : inactiveBorderClass,
                    outerClassName
                )}
            >
                <img
                    src={src || placeholderSrc || ""}
                    alt={alt}
                    className={clsx(
                        "rounded-full object-cover border-2 border-white shadow",
                        innerImgClassName
                    )}
                />
            </div>
        </div>
    );
};
