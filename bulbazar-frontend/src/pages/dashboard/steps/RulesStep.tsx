import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { PropertyRules } from "@/model/property-rules.ts";
import { useLanguage } from '@/contexts/language.context';

interface RulesStepProps {
    rules: PropertyRules;
    rulesUpdate: (newRules: PropertyRules) => void;
    onBack: () => void;
    onSubmit: () => void;
}

export function RulesStep({ rules, rulesUpdate, onBack, onSubmit }: RulesStepProps) {
    const { t } = useLanguage();

    const updateSimpleField = (key: keyof PropertyRules, value: string) => {
        rulesUpdate({
            ...rules,
            [key]: value
        });
    };

    const updateBooleanWithDescField = (key: keyof PropertyRules, enabled: boolean) => {
        const current = rules[key] as { enabled: boolean; description: string };
        rulesUpdate({
            ...rules,
            [key]: {
                ...current,
                enabled
            }
        });
    };

    return (
        <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                    <Label htmlFor="checkin">{t('wizard.checkinTime')}</Label>
                    <Input
                        id="checkin"
                        value={rules.checkin}
                        onChange={(e) => updateSimpleField("checkin", e.target.value)}
                        placeholder={t('wizard.timePlaceholder')}
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="checkout">{t('wizard.checkoutTime')}</Label>
                    <Input
                        id="checkout"
                        value={rules.checkout}
                        onChange={(e) => updateSimpleField("checkout", e.target.value)}
                        placeholder={t('wizard.timePlaceholder')}
                    />
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                    <Label htmlFor="paymentOptions">{t('wizard.paymentOptions')}</Label>
                    <Input
                        id="paymentOptions"
                        value={rules.paymentOptions}
                        onChange={(e) => updateSimpleField("paymentOptions", e.target.value)}
                        placeholder={t('wizard.paymentPlaceholder')}
                    />
                </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between border p-4 rounded-lg">
                    <Label htmlFor="smokingAllowed">{t('wizard.smokingAllowed')}</Label>
                    <Switch
                        id="smokingAllowed"
                        checked={rules.smokingAllowed?.enabled}
                        onCheckedChange={(value) => updateBooleanWithDescField("smokingAllowed", value)}
                    />
                </div>

                <div className="flex items-center justify-between border p-4 rounded-lg">
                    <Label htmlFor="partiesAllowed">{t('wizard.partiesAllowed')}</Label>
                    <Switch
                        id="partiesAllowed"
                        checked={rules.partiesAllowed?.enabled}
                        onCheckedChange={(value) => updateBooleanWithDescField("partiesAllowed", value)}
                    />
                </div>

                <div className="flex items-center justify-between border p-4 rounded-lg">
                    <Label htmlFor="petsAllowed">{t('wizard.petsAllowed')}</Label>
                    <Switch
                        id="petsAllowed"
                        checked={rules.petsAllowed?.enabled}
                        onCheckedChange={(value) => updateBooleanWithDescField("petsAllowed", value)}
                    />
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="quiteHours">{t('wizard.quietHours')}</Label>
                    <Input
                        id="quiteHours"
                        value={rules.quiteHours}
                        onChange={(e) => updateSimpleField("quiteHours", e.target.value)}
                        placeholder={t('wizard.quietHoursPlaceholder')}
                    />
                </div>
            </div>

            <div className="wizard-footer">
                <Button variant="outline" onClick={onBack}>
                    {t('wizard.back')}
                </Button>
                <Button className="btn-primary" onClick={onSubmit}>
                    {t('common.continue')}
                </Button>
            </div>
        </div>
    );
}
