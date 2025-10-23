import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { PropertyRules } from "@/model/property-rules.ts";
import { BooleanWithDescription } from "@/model/boolean-with-description";
import { useLanguage } from "@/contexts/language.context";

interface PropertyRulesConfigProps {
    value: PropertyRules;
    onChange: (rules: PropertyRules) => void;
}

export default function PropertyRulesConfig({ value, onChange }: PropertyRulesConfigProps) {
    const { t } = useLanguage();

    const handleChange = <K extends keyof PropertyRules>(key: K, val: PropertyRules[K]) => {
        onChange({ ...value, [key]: val });
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-1 gap-6 p-4">
            <RuleRowItem
                label={t('propertyRules.checkinTime')}
                keyName="checkin"
                value={value}
                onChange={handleChange}
            />
            <RuleRowItem
                label={t('propertyRules.checkoutTime')}
                keyName="checkout"
                value={value}
                onChange={handleChange}
            />
            <RuleRowItem
                label={t('propertyRules.smokingAllowed')}
                keyName="smokingAllowed"
                hasSwitch={true}
                value={value}
                onChange={handleChange}
            />
            <RuleRowItem
                label={t('propertyRules.paymentOptions')}
                keyName="paymentOptions"
                value={value}
                onChange={handleChange}
            />
            <RuleRowItem
                label={t('propertyRules.partiesAllowed')}
                keyName="partiesAllowed"
                hasSwitch={true}
                value={value}
                onChange={handleChange}
            />
            <RuleRowItem
                label={t('propertyRules.petsAllowed')}
                keyName="petsAllowed"
                hasSwitch={true}
                value={value}
                onChange={handleChange}
            />
            <RuleRowItem
                label={t('propertyRules.quietHours')}
                keyName="quiteHours"
                value={value}
                onChange={handleChange}
            />
        </div>
    );
}

const RuleRowItem = ({
    label,
    keyName,
    hasSwitch = false,
    value,
    onChange,
}: {
    label: string;
    keyName: keyof PropertyRules;
    hasSwitch?: boolean;
    value: PropertyRules;
    onChange: <K extends keyof PropertyRules>(key: K, val: PropertyRules[K]) => void;
}) => {
    const { t } = useLanguage();

    const handleDescriptionChange = (val: string) => {
        if (hasSwitch) {
            const currentItem = value[keyName] as BooleanWithDescription;
            const newval = {
                ...currentItem,
                description: val
            };
            onChange(keyName, newval);
        } else {
            onChange(keyName, val);
        }
    }

    const handleSwitchChange = (val: boolean) => {
        const currentItem = value[keyName] as BooleanWithDescription;
        const newval = {
            ...currentItem,
            enabled: val
        };
        onChange(keyName, newval);
    }

    const showDescription = (value: any) => {
        if (typeof value == "object") {
            return value.description;
        } else if (typeof value == "string") {
            return value;
        }
        else return '';
    }

    return (
        <div className="grid grid-cols-[250px_1fr] items-center gap-4 w-full">
            <div className="flex items-center justify-between w-full">
                <Label htmlFor={keyName} className="whitespace-nowrap">
                    {label}
                </Label>
                {hasSwitch && (
                    <Switch
                        id={keyName}
                        checked={!!(value[keyName] as BooleanWithDescription)?.enabled}
                        onCheckedChange={handleSwitchChange}
                    />
                )}
            </div>
            <Input
                className="w-full"
                value={showDescription(value[keyName])}
                onChange={(e) => handleDescriptionChange(e.target.value)}
                placeholder={t('propertyRules.detailsFor', { label: label.toLowerCase() })}
            />
        </div>
    );
};
