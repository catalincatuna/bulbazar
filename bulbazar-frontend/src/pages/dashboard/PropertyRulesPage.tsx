import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useProperty } from "@/contexts/property.context";
import { Property } from "@/model/property.ts";
import { PropertyService } from "@/services/PropertyService.ts";
import { Button } from "@/components/ui/button";
import {toast} from "sonner";
import PropertyRulesConfig from "@/pages/dashboard/config/PropertyRulesConfig.tsx";
import { PropertyRules, PropertyRulesUtils } from "@/model/property-rules.ts"; // Adjust path as needed
import { useLanguage } from '@/contexts/language.context';

export default function PropertyRulesPage() {
    const { t } = useLanguage();
    const { id } = useParams<{ id: string }>();
    const { selectedProperty, updateProperty } = useProperty();

    const [property, setProperty] = useState<Property>();
    const [rules, setRules] = useState<PropertyRules>(PropertyRulesUtils.emptyRules());

    useEffect(() => {
        if (!id) return;

        PropertyService.getProperty(id).then((property) => {
            setProperty(property);
            setRules(property.rules || {});
        });
    }, [id]);

    const handleSave = () => {
        if (!property) return;
        PropertyService.patchProperty(property._id, {rules}).then(updatedProperty => {
            updateProperty(property._id, updatedProperty);
            toast.success(t('property.settingsUpdated'));
        })
    };

    if (!id || !property) {
        return <p className="p-4 text-muted-foreground">{t('property.noPropertySelected')}</p>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">{t('property.rules')}</h1>
            </div>

            <PropertyRulesConfig
                value={rules}
                onChange={(updated) => setRules(updated)}
            />
            <div>
                <Button onClick={handleSave}>{t('property.save')}</Button>
            </div>
        </div>
    );
}
