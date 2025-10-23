import {Input} from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import {useState} from "react";
import {Button} from "@/components/ui/button.tsx";
import {ExternalPropertyService} from "@/services/ExternalPropertyService.ts";
import {ExternalPropertyDetails} from "@/model/external-property-details.ts";
import {DialogFooter} from "@/components/ui/dialog.tsx";
import {PropertyRulesUtils} from "@/model/property-rules.ts";
import {PropertyFacilitiesUtils} from "@/model/property-facilities.ts";
import { useLanguage } from '@/contexts/language.context';
import { toast } from "sonner";

interface PropertyLinkStepProps {
    onDismiss: () => void;
    onUrlSubmit: (url?: string) => void;
}

const airbnbRegex = /^https?:\/\/(www\.)?airbnb\.[a-z.]+\/rooms\/\d+/i;
const bookingRegex = /^https?:\/\/(www\.)?booking\.com\/hotel\/[a-z]{2}\/[a-zA-Z0-9_-]+/;


export function PropertyLinkStep({onDismiss, onUrlSubmit}: PropertyLinkStepProps) {
    const { t } = useLanguage();
    const [propertyURL, setPropertyURL] = useState<string>('');
    const [inputError, setInputError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);


    const processSteps = [
        'wizard.collectingData',
        'wizard.facilitiesList',
        'wizard.extractingInfo',
        'wizard.postProcessing',
    ];

    const submitWithNoLink = () => {
        // onSubmit({
        //     name: '',
        //     url: '',
        //     address: '',
        //     rules: PropertyRulesUtils.emptyRules(),
        //     facilities: PropertyFacilitiesUtils.emptyFacilities(),
        //     description: '',
        //     image: '',
        // })
        onUrlSubmit(undefined);
    }

    const handleUrlSubmit = async () => {
        if (!propertyURL) return;
        const isValidUrl = airbnbRegex.test(propertyURL) || bookingRegex.test(propertyURL);
        if (!isValidUrl) {
            setInputError('Invalid input');
            return;
        }
        onUrlSubmit(propertyURL);


    };

    return (
        <div className="flex flex-col flex-grow justify-between">
            <div className="space-y-4 pt-4">
                <div className="text-center mb-6">
                    <p className="text-muted-foreground">
                        {t('wizard.enterUrl')}
                    </p>
                </div>

                <div className="grid gap-2">
                    <Label htmlFor="propertyUrl">{t('wizard.bookingUrl')}</Label>
                    <Input
                        id="propertyUrl"
                        value={propertyURL}
                        onChange={(e) => setPropertyURL(e.target.value)}
                        placeholder={t('wizard.urlPlaceholder')}
                        disabled={loading}
                    />
                    <div className="flex justify-between items-center mt-1 min-h-[1.25rem]">
                        <span className="text-sm text-red-500">
                            {inputError ? t(inputError) : null}
                        </span>
                        {!loading && (
                            <button
                                type="button"
                                onClick={submitWithNoLink}
                                className="text-xs text-muted-foreground hover:text-primary transition underline opacity-80"
                            >
                                {t('wizard.continueWithoutLink')}
                            </button>
                        )}
                    </div>
                    {loading && (
                        <div className="space-y-4 py-4">
                            <div className="flex justify-center items-center space-x-2 mb-4">
                                {[0, 1, 2].map((i) => (
                                    <div
                                        key={i}
                                        className="w-3 h-3 bg-primary rounded-full animate-pulse"
                                        style={{
                                            animationDelay: `${i * 0.2}s`,
                                            animationDuration: '1s',
                                        }}
                                    />
                                ))}
                            </div>
                            <div className="space-y-2 max-h-20">
                                {processSteps.map((step, index) => (
                                    <div
                                        key={index}
                                        className={`text-sm text-center transition-all duration-500 ease-out ${index <= currentStep
                                            ? 'opacity-100 transform translate-y-0'
                                            : 'opacity-0 transform -translate-y-4'
                                        }`}
                                        style={{
                                            transitionDelay: `${index * 500}ms`
                                        }}
                                    >
                                        <span className={`inline-flex items-center space-x-2 ${index < currentStep ? 'text-green-600' :
                                            index === currentStep ? 'text-primary' : 'text-muted-foreground'
                                        }`}>
                                            {index < currentStep && (
                                                <span className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
                                                    <span className="text-white text-xs">✓</span>
                                                </span>
                                            )}
                                            {index === currentStep && (
                                                <span className="w-4 h-4 bg-primary rounded-full animate-pulse"/>
                                            )}
                                            {index > currentStep && (
                                                <span className="w-4 h-4 border-2 border-muted-foreground rounded-full"/>
                                            )}
                                            <span className="text-xs">{t(step)}</span>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            <div className="wizard-footer">
                <Button variant="outline" onClick={onDismiss} disabled={loading}>
                    {t('common.cancel')}
                </Button>
                <Button className="btn-primary" onClick={handleUrlSubmit} disabled={loading || !propertyURL}>
                    {loading ? t('common.loading') : t('common.continue')}
                </Button>
            </div>
        </div>
    );
}
