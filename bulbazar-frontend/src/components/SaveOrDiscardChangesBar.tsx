import {Button} from "@/components/ui/button.tsx";
import React from "react";
import {useLanguage} from "@/contexts/language.context.tsx";

interface SaveOrDiscardChangesBarProps {
    onDiscard: () => void;
    onSave: () => void;
}

const SaveOrDiscardChangesBar = (props: SaveOrDiscardChangesBarProps) => {
    const {t} = useLanguage();
    return (
        <div className="mx-auto w-full max-w-5xl px-4 pb-4">
            <div
                className="rounded-2xl max-w-5xl border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-lg p-3 md:p-4 flex flex-col md:flex-row items-center gap-3">
                <div className="text-sm text-muted-foreground">
                    {t("common.unsavedChanges")}
                </div>
                <div className="ms-auto flex items-center gap-2">
                    <Button variant="secondary" onClick={props.onDiscard}>
                        {t("common.discard") || "Discard"}
                    </Button>
                    <Button onClick={props.onSave}>
                        {t("property.save") || "Save"}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default SaveOrDiscardChangesBar;