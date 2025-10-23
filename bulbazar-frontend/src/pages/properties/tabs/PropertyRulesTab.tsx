import PropertyRulesConfig from "@/pages/dashboard/config/PropertyRulesConfig.tsx";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { PropertyService } from "@/services/PropertyService.ts";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/language.context.tsx";
import { Property } from "@/model/property.ts";
import { PropertyRules } from "@/model/property-rules.ts";
import SaveOrDiscardChangesBar from "@/components/SaveOrDiscardChangesBar.tsx";

export interface PropertyRulesTabProps {
    property: Property;
    onRulesUpdated: (p: Property) => void;
}

const stringify = (v: unknown) => {
    try {
        return JSON.stringify(v ?? {});
    } catch {
        return "";
    }
};

const PropertyRulesTab = ({ property, onRulesUpdated }: PropertyRulesTabProps) => {
    const { t } = useLanguage();
    const [rules, setRules] = useState<PropertyRules>(property.rules);

    // baseline snapshot to detect "dirty"
    const baselineRef = useRef(stringify(property.rules));
    const isDirty = useMemo(() => stringify(rules) !== baselineRef.current, [rules]);

    useEffect(() => {
        return () => {
            if (isDirty) {
                // will show if <Toaster/> is mounted above and we stay in the SPA
                toast.warning("Your changes were not saved");
            }
        };
    }, [isDirty]);

    const handleSave = useCallback(async () => {
        try {
            const updatedProperty = await PropertyService.patchProperty(property._id, { rules });
            onRulesUpdated(updatedProperty);
            setRules(updatedProperty.rules);
            baselineRef.current = stringify(updatedProperty.rules);
            toast.success(t("property.settingsUpdated"));
        } catch (e: any) {
            toast.error(e?.message ?? t("common.error"));
        }
    }, [rules, property._id, onRulesUpdated]);

    const handleDiscard = () => {
        try {
            setRules(JSON.parse(baselineRef.current));
            toast(t("common.discarded") || "Changes discarded");
        } catch {
            setRules(property.rules);
            toast(t("common.reverted") || "Reverted to last saved");
        }
    };

    // Warn on refresh/close if unsaved changes
    useEffect(() => {
        const onBeforeUnload = (e: BeforeUnloadEvent) => {
            if (!isDirty) return;
            e.preventDefault();
            e.returnValue = "";
        };
        window.addEventListener("beforeunload", onBeforeUnload);
        return () => window.removeEventListener("beforeunload", onBeforeUnload);
    }, [isDirty]);

    // Ctrl/Cmd + S to save
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            const isSaveShortcut = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s";
            if (isSaveShortcut) {
                e.preventDefault();
                if (isDirty) handleSave();
            }
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [isDirty, handleSave]);

    return (
        <>
            <PropertyRulesConfig
                value={rules}
                onChange={(updated: PropertyRules) => setRules(updated)}
            />

            {/* Spacer so content isn't covered by the sticky bar */}
            <div className="h-20" />

            {/* Sticky Save Bar (fixed, shows only when dirty) */}
            <div
                className={`fixed inset-x-0 bottom-0 z-40 transition-transform duration-200 ${
                    isDirty ? "translate-y-0" : "translate-y-full"
                }`}
                aria-hidden={!isDirty}
                style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
            >
                <SaveOrDiscardChangesBar onDiscard={handleDiscard} onSave={handleSave}/>
            </div>
        </>
    );
};

export default PropertyRulesTab;
