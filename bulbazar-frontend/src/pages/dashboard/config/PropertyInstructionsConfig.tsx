import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import {PropertyCustomInstruction} from "@/model/property-custom-instruction.ts";
import { useLanguage } from "@/contexts/language.context";

const MAX_INSTRUCTIONS = 20;

interface Props {
    value: PropertyCustomInstruction[];
    onChange: (updated: PropertyCustomInstruction[]) => void;
}

export default function PropertyInstructionsConfig({ value = [], onChange }: Props) {
    const { t } = useLanguage();
    const count = value?.length ?? 0;
    const canAdd = count < MAX_INSTRUCTIONS;

    const addInstruction = () => {
        if (!canAdd) return;
        onChange([...(value ?? []), { title: "", description: "" }]);
    };

    const removeAt = (index: number) => {
        const next = (value ?? []).slice();
        next.splice(index, 1);
        onChange(next);
    };

    const updateAt = (index: number, patch: Partial<PropertyCustomInstruction>) => {
        const next = (value ?? []).slice();
        next[index] = { ...next[index], ...patch };
        onChange(next);
    };

    return (
        <div className="">

            <div className="space-y-4 mb-4">
                {(value ?? []).map((item, idx) => (
                    <div
                        key={idx}
                        className="rounded-xl"
                    >
                        <div className="flex items-start gap-3 ml-2">
                            <div className="mt-2 text-sm text-muted-foreground w-4 shrink-0">{idx + 1}.</div>

                            <div className="flex-1 space-y-3">
                                <Input
                                    placeholder={t('propertyInstructions.addInstructionPlaceholder')}
                                    value={item.title ?? ""}
                                    onChange={(e) => updateAt(idx, {title: e.target.value})}
                                />
                                <Textarea
                                    placeholder={t('propertyInstructions.addInstructionPlaceholder')}
                                    value={item.description ?? ""}
                                    onChange={(e) => updateAt(idx, {description: e.target.value})}
                                    className="min-h-[96px]"
                                />
                            </div>

                            <div className="shrink-0">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => removeAt(idx)}
                                    aria-label="Remove instruction"
                                >
                                    <Trash2 className="h-5 w-5"/>
                                </Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-3 ml-10">
                <Button variant="outline" onClick={addInstruction} disabled={!canAdd}>
                    <Plus className="mr-0 h-4 w-4"/>
                    {t('propertyInstructions.addInstruction')}
                </Button>
            </div>
        </div>
    );
}
