import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PropertyFacilities, PropertyFacilitiesUtils } from "@/model/property-facilities";
import {BooleanWithDescription} from "@/model/boolean-with-description.ts";
import { Trash2 } from "lucide-react";
import { useLanguage } from "@/contexts/language.context";

interface Props {
    value: PropertyFacilities;
    onChange: (updated: PropertyFacilities) => void;
}

export default function PropertyFacilitiesConfig({ value = PropertyFacilitiesUtils.emptyFacilities(), onChange }: Props) {
    const { t } = useLanguage();

    const handleItemChange = (key: keyof PropertyFacilities, val: any) => {
        onChange({...value, [key]: val});
    };

    const facilitiesList: { key: keyof PropertyFacilities; label: string, placeholder?: string }[] = [
        { key: "parking", label: "facilities.parking" },
        { key: "wifi", label: "facilities.wifi" },
        { key: "airConditioner", label: "facilities.airConditioner" },
        { key: "fan", label: "facilities.fan" },
        { key: "smokingArea", label: "facilities.smokingArea" },
        { key: "heating", label: "facilities.heating" },
        { key: "elevator", label: "facilities.elevator" },
        { key: "wheelchairAccessible", label: "facilities.wheelchairAccessible" },
        { key: "towelsProvided", label: "facilities.towelsProvided" },
        { key: "safeBox", label: "facilities.safeBox" },
        { key: "beds", label: "facilities.beds" },
        { key: "refrigerator", label: "facilities.refrigerator" },
        { key: "oven", label: "facilities.oven" },
        { key: "hob", label: "facilities.hob" },
        { key: "microwave", label: "facilities.microwave" },
        { key: "coffeeMachine", label: "facilities.coffeeMachine" },
        { key: "washingMachine", label: "facilities.washingMachine" },
        { key: "dishWasher", label: "facilities.dishWasher" },
        { key: "clothesDrier", label: "facilities.clothesDrier" },
        { key: "hairDryer", label: "facilities.hairDryer" },
        { key: "iron", label: "facilities.iron" },
        { key: "shower", label: "facilities.shower" },
        { key: "bath", label: "facilities.bath" },
        { key: "privateBathroom", label: "facilities.privateBathroom" },
        { key: "spa", label: "facilities.spa" },
        { key: "pool", label: "facilities.pool" },
        { key: "tv", label: "facilities.tv" },
        { key: "tvStreamingService", label: "facilities.tvStreamingService" },
        { key: "barbeque", label: "facilities.barbeque" },
        { key: "terrace", label: "facilities.terrace" },
        { key: "minibar", label: "facilities.minibar" },
    ];


    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4">
            {facilitiesList.map(({ key, label }) => (
                <BooleanFacilityItem
                    key={key}
                    id={key}
                    label={t(label)}
                    item={value[key] as BooleanWithDescription}
                    onItemChange={(val) => handleItemChange(key, val)}
                />
            ))}
        </div>
    );
}


interface FacilityConfigItemProps {
    id: string; // a unique key (e.g. the property key)
    label: string;
    item: BooleanWithDescription;
    onItemChange: (item: BooleanWithDescription) => void;
}

const BooleanFacilityItem = ({
                             id,
                             label,
                                item,
                                               onItemChange,
                                           }: FacilityConfigItemProps) => {
    const { t } = useLanguage();

    const onToggleChange = (value: boolean) => {
        onItemChange({...item, enabled: value});
    }

    const onDescriptionChange = (e: any) => {
        const value = e.target.value;
        onItemChange({...item, description: value});
    }

    const onClearDescription = () => {
        onItemChange({ ...item, description: "" });
    }

    return (
        <div className="flex items-center gap-4">
            {/* The label takes a fixed width */}
            <Label htmlFor={id} className="w-40">{label}</Label>
            {/* The switch */}
            <Switch
                id={id}
                checked={item?.enabled ?? false}
                onCheckedChange={onToggleChange}
            />
            <div className="flex items-center gap-1">
                {/* The input stretches to fill remaining space */}
                <Input
                    placeholder={t('facilities.mentionsAbout').replace('{facility}', label.toLowerCase())}
                value={item?.description ?? ""}
                onChange={onDescriptionChange}
                className="flex-1"
            />
                {/* Clear button */}
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onClearDescription}
                    className="h-8 w-8 p-0"
                    title={t('facilities.clearDescription')}
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </div>

        </div>
    );
}