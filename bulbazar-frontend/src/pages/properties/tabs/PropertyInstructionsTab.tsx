import PropertyInstructionsConfig from "@/pages/dashboard/config/PropertyInstructionsConfig";
import { PropertyCustomInstruction } from "@/model/property-custom-instruction";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PropertyService } from "@/services/PropertyService";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/language.context";
import { Property } from "@/model/property";
import {InfoIcon} from "lucide-react";
import SaveOrDiscardChangesBar from "@/components/SaveOrDiscardChangesBar.tsx";

export interface PropertyInstructionsTabProps {
    property: Property;
    onInstructionsUpdated: (p: Property) => void;
}

const stringify = (v: unknown) => {
    try {
        return JSON.stringify(v ?? {});
    } catch {
        return "";
    }
};

const ensureInitial = (list?: PropertyCustomInstruction[] | null): PropertyCustomInstruction[] => {
    if (Array.isArray(list) && list.length > 0) return list;
    // Default 2 empty instructions
    return [
        { title: "", description: "" },
        { title: "", description: "" },
    ];
};

const PropertyInstructionsTab = ({ property, onInstructionsUpdated }: PropertyInstructionsTabProps) => {
    const { t } = useLanguage();

    const [instructions, setInstructions] = useState<PropertyCustomInstruction[]>(property.instructions || []);

    // baseline snapshot to detect "dirty"
    const baselineRef = useRef(stringify(instructions));
    const isDirty = useMemo(() => stringify(instructions) !== baselineRef.current, [instructions]);

    // Toast on unmount if dirty (SPA nav)
    useEffect(() => {
        return () => {
            if (isDirty) {
                toast.warning(t("propertyInstructions.changesNotSaved"));
            }
        };
    }, [isDirty]);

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
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isDirty]);

    const handleSave = async () => {
        try {
            const updatedProperty = await PropertyService.patchProperty(property._id, { instructions });
            onInstructionsUpdated(updatedProperty);
            baselineRef.current = stringify(updatedProperty.instructions ?? instructions);
            toast.success(t("property.settingsUpdated"));
        } catch (e: any) {
            toast.error(e?.message ?? t("common.error"));
        }
    };

    const handleDiscard = () => {
        try {
            setInstructions(JSON.parse(baselineRef.current));
            toast(t("common.discarded"));
        } catch {
            setInstructions(ensureInitial((property as any).instructions));
            toast(t("common.reverted"));
        }
    };

    return (
        <>
            <div className="px-12 py-6 bg-primary/5 rounded">
                <div className="flex flex-row gap-2 items-center mb-2">
                    <InfoIcon size={16} /><h4 className="font-semibold">{t('propertyInstructions.title')}</h4>
                </div>
                <p className="text-sm text-gray-600">{t('propertyInstructions.description')}</p>
            </div>
            <PropertyInstructionsConfig
                value={instructions}
                onChange={(updated) => setInstructions(updated)}
            />

            {/* Spacer so content isn't covered by the sticky bar */}
            <div className="h-20" />

            {/* Sticky Save Bar (fixed, shows only when dirty) */}
            {/* Sticky Save Bar (shows only when dirty) */}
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

export default PropertyInstructionsTab;
