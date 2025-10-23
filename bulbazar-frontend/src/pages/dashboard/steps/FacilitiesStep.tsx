import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { PropertyFacilities } from "@/model/property-facilities.ts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {Fragment} from 'react';
import { useLanguage } from '@/contexts/language.context';

interface FacilitiesStepProps {
    facilities: PropertyFacilities;
    facilitiesUpdate: (newFacilities: PropertyFacilities) => void;
    onBack: () => void;
    onSubmit: () => void;
}

export function FacilitiesStep({ facilities, facilitiesUpdate, onBack, onSubmit }: FacilitiesStepProps) {
    const { t } = useLanguage();
    const onChange = (key: string, value: any) => {
        facilitiesUpdate({ ...facilities, [key]: value });
    };

    const toggle = (key: keyof PropertyFacilities) => (value: boolean) => {
        facilitiesUpdate({ ...facilities, [key]: {enabled: value} });
    };

    return (
        <Fragment>
            <div className="wizard-body">
                <div className="grid gap-4 md:grid-cols-3">
                    {[
                        "parking",
                        "wifi",
                        "airConditioner",
                        "fan",
                        "smokingArea",
                        "heating",
                        "elevator",
                        "wheelchairAccessible",
                        "towelsProvided",
                        "safeBox",
                        "refrigerator",
                        "oven",
                        "hob",
                        "microwave",
                        "coffeeMachine",
                        "washingMachine",
                        "dishWasher",
                        "clothesDrier",
                        "hairDryer",
                        "iron",
                        "shower",
                        "bath",
                        "privateBathroom",
                        "spa",
                        "pool",
                        "tv",
                        "tvStreamingService",
                        "barbeque",
                        "terrace",
                        "minibar"
                    ].map((key) => (
                        <div key={key} className="flex items-center justify-between border p-4 rounded-lg">
                            <Label
                                htmlFor={key}>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</Label>
                            <Switch
                                id={key}
                                checked={typeof facilities[key as keyof PropertyFacilities] === 'object' && 'enabled' in facilities[key as keyof PropertyFacilities] ? (facilities[key as keyof PropertyFacilities] as { enabled: boolean }).enabled : false}
                                onCheckedChange={toggle(key as keyof PropertyFacilities)}
                            />
                        </div>
                    ))}
                </div>

                <div className="grid gap-2 mt-8">
                    <Label htmlFor="beds">{t('wizard.beds')}</Label>
                    <Input
                        id="beds"
                        value={Array.isArray(facilities.beds) ? facilities.beds.join(", ") : ""}
                        onChange={(e) =>
                            onChange("beds", e.target.value.split(",").map(b => b.trim()).filter(Boolean))
                        }
                        placeholder={t('wizard.bedsPlaceholder')}
                    />
                </div>

            </div>
            <div className="wizard-footer">
                <Button variant="outline" onClick={onBack}>
                    {t('wizard.back')}
                </Button>
                <Button className="btn-primary" onClick={onSubmit}>
                    {t('wizard.finish')}
                </Button>
            </div>
        </Fragment>
    );
}
