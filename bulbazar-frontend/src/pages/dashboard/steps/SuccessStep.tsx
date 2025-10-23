import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {useNavigate} from "react-router-dom";
import { useLanguage } from "@/contexts/language.context";

/**
 * Drop this component on your final wizard step.
 * - Uses Tailwind + shadcn + Framer Motion (already a dep in shadcn projects)
 * - 0 external assets
 * - Works in both light/dark
 *
 * Usage:
 * <SuccessStep title="All set!" message="Your training was published." onDone={() => router.push("/dashboard")} />
 */
export default function SuccessStep({onComplete}: {
    title?: string;
    message?: string;
    onComplete?: () => void;
    cta?: string;
}) {
    const navigate = useNavigate();
    const { t } = useLanguage();

    return (
        <div className="w-full">
            <CardContent className="flex flex-col items-center gap-6 py-8">
                <AnimatePresence>
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 16 }}
                        className="relative"
                    >
                        {/* Glow/pulse ring */}
                        <motion.div
                            className="absolute inset-0 rounded-full"
                            initial={{ boxShadow: "0 0 0 0 rgba(34,197,94,0.0)" }}
                            animate={{ boxShadow: [
                                    "0 0 0 0 rgba(34,197,94,0.0)",
                                    "0 0 0 14px rgba(34,197,94,0.08)",
                                    "0 0 0 0 rgba(34,197,94,0.0)",
                                ] }}
                            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                        />

                        {/* Circle + animated check */}
                        <motion.svg
                            width="132"
                            height="132"
                            viewBox="0 0 132 132"
                            className="drop-shadow-sm"
                        >
                            {/* Outer circle */}
                            <motion.circle
                                cx="66"
                                cy="66"
                                r="56"
                                fill="currentColor"
                                className="text-emerald-500/10"
                            />
                            {/* Stroke circle draw-in */}
                            <motion.circle
                                cx="66"
                                cy="66"
                                r="50"
                                fill="none"
                                strokeWidth="8"
                                className="stroke-emerald-500"
                                strokeLinecap="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.9, ease: "easeInOut", delay: 0.1 }}
                            />
                            {/* Check mark */}
                            <motion.path
                                d="M44 68 L60 84 L90 52"
                                fill="none"
                                strokeWidth="10"
                                className="stroke-emerald-500"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.7, ease: "easeInOut", delay: 0.5 }}
                            />
                        </motion.svg>
                    </motion.div>
                </AnimatePresence>

                <div className="text-center max-w-md">
                    <p className="text-muted-foreground text-sm sm:text-base">{t('wizard.successMessage')}</p>
                </div>
                <p>{t('wizard.nextStep')}:</p>
                    <Button variant="default" size="lg" className="rounded-2xl" onClick={onComplete}>
                    {t('wizard.configurePropertyAssistant')}
                    </Button>

            </CardContent>
        </div>
    );
}