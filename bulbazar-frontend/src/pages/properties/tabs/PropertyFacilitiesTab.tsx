import {Property} from "@/model/property.ts";
import PropertyFacilitiesConfig from "@/pages/dashboard/config/PropertyFacilitiesConfig.tsx";
import {Button} from "@/components/ui/button.tsx";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {PropertyService} from "@/services/PropertyService.ts";
import {toast} from "sonner";
import SaveOrDiscardChangesBar from "@/components/SaveOrDiscardChangesBar.tsx";
import { PropertyFacilities, PropertyFacilitiesUtils } from "@/model/property-facilities";
import { Trash2 } from "lucide-react";

export interface PropertyFacilitiesTabProps {
    property: Property;
    onFacilitiesUpdated: (p: Property) => void;
}

const stringify = (v: unknown) => {
    try {
        return JSON.stringify(v ?? {});
    } catch {
        return "";
    }
};

const PropertyFacilitiesTab = ({ property, onFacilitiesUpdated }: PropertyFacilitiesTabProps) => {
    const [facilities, setFacilities] = useState(property.facilities);

    // Keep a baseline snapshot to detect "dirty" state
    const baselineRef = useRef(stringify(property.facilities));
    const isDirty = useMemo(() => stringify(facilities) !== baselineRef.current, [facilities]);

    const handleSave = useCallback(async () => {
        try {
            const updatedProperty = await PropertyService.patchProperty(property._id, { facilities });
            onFacilitiesUpdated(updatedProperty);
            // Update local state to match server response
            setFacilities(updatedProperty.facilities);
            // reset baseline after successful save
            baselineRef.current = stringify(updatedProperty.facilities);
            toast.success("All changes saved");
        } catch (e: any) {
            toast.error(e?.message ?? "Failed to save");
        }
    }, [facilities, property._id, onFacilitiesUpdated]);

    const handleDiscard = () => {
        try {
            setFacilities(JSON.parse(baselineRef.current));
            toast("Changes discarded");
        } catch {
            setFacilities(property.facilities);
            toast("Reverted to last saved");
        }
    };

    const clearFacilities = () => {
        setFacilities(PropertyFacilitiesUtils.emptyFacilities());
    }

    useEffect(() => {
        return () => {
            if (isDirty) {
                // will show if <Toaster/> is mounted above and we stay in the SPA
                toast.warning("Your changes were not saved");
            }
        };
    }, [isDirty]);

    // Warn on refresh/close if there are unsaved changes
    useEffect(() => {
        const onBeforeUnload = (e: BeforeUnloadEvent) => {
            if (!isDirty) return;
            e.preventDefault();
            e.returnValue = "";
        };
        window.addEventListener("beforeunload", onBeforeUnload);
        return () => window.removeEventListener("beforeunload", onBeforeUnload);
    }, [isDirty]);

    // Ctrl/Cmd + S shortcut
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
            <div className="flex flex-col gap-0.5">
                <Button variant="ghost" className="self-end" onClick={clearFacilities}>
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear all
                </Button>
                <PropertyFacilitiesConfig
                value={facilities}
                onChange={(updated) => setFacilities(updated)}
            />


            </div>


            {/* Spacer so content isn't covered by the sticky bar */}
            <div className="h-20" />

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

export default PropertyFacilitiesTab;
