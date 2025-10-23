import { Fragment, useMemo, useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/language.context";

import { MainDetailsStep } from "@/pages/dashboard/steps/MainDetailsStep.tsx";
import { PropertyService } from "@/services/PropertyService.ts";
import { CreatePropertyRequest } from "@/model/create-property-request.ts";
import { PropertyLinkStep } from "@/pages/dashboard/steps/PropertyLinkStep.tsx";
import { ExternalPropertyDetails } from "@/model/external-property-details.ts";
import { RulesStep } from "@/pages/dashboard/steps/RulesStep.tsx";
import {PropertyRules, PropertyRulesUtils} from "@/model/property-rules.ts";
import { FacilitiesStep } from "@/pages/dashboard/steps/FacilitiesStep.tsx";
import {PropertyFacilities, PropertyFacilitiesUtils} from "@/model/property-facilities.ts";
import { Property } from "@/model/property.ts";
import LoadingComponent from "@/components/loading/loading.tsx";
import {LoadingStep} from "@/pages/dashboard/steps/LoadingStep.tsx";
import {ExternalPropertyService} from "@/services/ExternalPropertyService.ts";
import SuccessStep from "@/pages/dashboard/steps/SuccessStep.tsx";
import {useNavigate} from "react-router-dom";

// -----------------------------------------------------------------------------
//  Sidebar stepper (vertical) — matches the provided reference layout
// -----------------------------------------------------------------------------
function StepSidebar({
                         steps,
                         currentStep,
                     }: {
    steps: { number: number; label: string }[];
    currentStep: number;
}) {
    const { t } = useLanguage();
    return (
        <aside className="relative rounded-xl overflow-hidden bg-primary p-6 text-white">
            {/* Decorative blob to mimic the reference illustration */}
            <svg
                className="pointer-events-none absolute -bottom-6 -left-6 h-40 w-40 opacity-30"
                viewBox="0 0 200 200"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M39.4,-62.1C51.6,-55.3,63.9,-48.4,72.6,-37.9C81.4,-27.3,86.7,-13.7,87.8,0.6C88.9,14.9,85.8,29.8,77.6,41.1C69.3,52.4,55.9,60.1,42.2,66.1C28.5,72.2,14.2,76.7,0.1,76.6C-14.1,76.5,-28.2,71.9,-41.1,64.8C-54,57.7,-65.8,47.9,-71.7,35.1C-77.5,22.2,-77.3,6.3,-74.8,-8.1C-72.3,-22.6,-67.5,-35.4,-59.7,-46.1C-51.9,-56.8,-41.1,-65.3,-29.3,-72.1C-17.4,-78.9,-8.7,-84.1,0.6,-85.4C9.9,-86.7,19.9,-84.1,39.4,-62.1Z"
                    fill="currentColor"
                />
            </svg>

            <ol className="relative space-y-6">
                {steps.map((step, idx) => {
                    const active = currentStep === step.number;
                    const completed = currentStep > step.number;
                    return (
                        <li key={step.number} className="relative pl-1">
                            {/* connector line */}

                            <div className="flex items-center gap-4">
                                <div
                                    className={[
                                        "flex h-8 w-8 items-center justify-center rounded-full border-2 transition-all",
                                        active
                                            ? "bg-white text-indigo-600 border-white shadow"
                                            : completed
                                                ? "bg-white/90 text-indigo-700 border-white/90"
                                                : "bg-white/20 text-white border-white/50",
                                    ].join(" ")}
                                >
                                    {step.number}
                                </div>
                                <div className="leading-tight">
                                    <div className="text-[10px] uppercase tracking-wide opacity-80">{t('wizard.step')} {step.number}</div>
                                    <div className="font-medium">{step.label}</div>
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </aside>
    );
}

// -----------------------------------------------------------------------------
//  Main wizard component with two-column layout
// -----------------------------------------------------------------------------
export function CreatePropertyWizard({
                                         onDismiss,
                                         onSuccess,
                                     }: {
    onDismiss: () => void;
    onSuccess: (p: Property) => void;
}) {
    const { t } = useLanguage();
    const [getPropertyFailed, setGetPropertyFailed] = useState<boolean>(false);
    const [currentStep, setCurrentStep] = useState<number>(1);
    const [createdProperty, setCreatedProperty] = useState<Property | undefined>(undefined);
    const navigate = useNavigate();
    const [request, setRequest] = useState<CreatePropertyRequest>(
        undefined as unknown as CreatePropertyRequest
    );

    const steps = useMemo(
        () => [
            { number: 1, label: t("wizard.propertyUrl") },
            { number: 2, label: t("wizard.fetchingDetails") },
            { number: 3, label: t("wizard.baseDetails") },
            { number: 4, label: t("wizard.complete") },
        ],
        [t]
    );

    const back = () => {
        if (currentStep === 3) {
            setCurrentStep(1);
        } else {
            setCurrentStep((step) => Math.max(step - 1, 1));
        }
    }
    const next = () => {
        setCurrentStep((step) => Math.min(step + 1, steps.length));
    }

    const handleCreateSuccess = (property: Property) => {
        setCreatedProperty(property);
        setCurrentStep((step) => Math.min(step + 1, steps.length));
    }

    const onRulesUpdate = (rules: PropertyRules) => {
        setRequest({ ...request, rules });
    };

    const handleFacilitiesUpdate = (facilities: PropertyFacilities) => {
        setRequest({ ...request, facilities });
    };

    const onPropertyChange = (property: CreatePropertyRequest) => {
        setRequest({ ...property });
    };

    const handleFetchedProperty = (data: ExternalPropertyDetails) => {
        const initialRequest: CreatePropertyRequest = {
            name: data.name,
            address: data.address,
            facilities: data.facilities,
            description: data.description,
            rules: data.rules,
            propertyUrl: data.url,
            externalImageUrl: data.image,
            image: undefined as any,
        } as CreatePropertyRequest;

        setRequest(initialRequest);
        setCurrentStep(3);
    };

    const handleUrlSubmit = async (propertyURL?: string) => {
        setRequest({
            name: '',
            propertyUrl: propertyURL,
            address: '',
            rules: PropertyRulesUtils.emptyRules(),
            facilities: PropertyFacilitiesUtils.emptyFacilities(),
            description: '',
            image: '',
        });
        if (propertyURL) {
            setCurrentStep(2);
        } else {
            // skip fetching/loading step
            setCurrentStep(3);
        }
    }

    const handleCompleteFlow = () => {
        onDismiss();
        navigate(`/properties/${createdProperty!._id}`);
    }

    const handleFetchPropertyError = () => {
        setRequest({
            name: '',
            propertyUrl: request.propertyUrl,
            address: '',
            rules: PropertyRulesUtils.emptyRules(),
            facilities: PropertyFacilitiesUtils.emptyFacilities(),
            description: '',
            image: '',
        });

        setGetPropertyFailed(true);
        setCurrentStep(3);
    }

    const currentStepLabel = steps.find((s) => s.number === currentStep)?.label;

    return (
        <Fragment>
            <div className="grid gap-6 md:grid-cols-[280px,1fr] rounded-2xl">
                {/* LEFT: Sidebar */}
                <StepSidebar steps={steps} currentStep={currentStep} />

                {/* RIGHT: Content */}
                <section className="rounded-xl p-6 md:p-8">
                    <header className="mb-6">
                        <h2 className="text-3xl font-bold tracking-tight">{currentStepLabel}</h2>
                        <p className={[
                            "text-sm text-muted-foreground mt-1",
                            getPropertyFailed ? "text-yellow-500" : ""
                        ].join(" ")}>
                            {t('wizard.fillRequiredDetails')}
                        </p>
                    </header>

                    <div className="min-h-[360px] flex">
                        {currentStep === 1 && (
                            <PropertyLinkStep onDismiss={onDismiss} onUrlSubmit={handleUrlSubmit} />
                        )}
                        {currentStep === 2 && (
                            <LoadingStep url={request.propertyUrl!} onExternalPropertyFetched={handleFetchedProperty} onError={handleFetchPropertyError} />
                        )}
                        {currentStep === 3 && (
                            <MainDetailsStep
                                onPropertyChange={onPropertyChange}
                                onCreateSuccess={handleCreateSuccess}
                                onBack={back}
                                request={request}
                            />
                        )}
                        {currentStep === 4 && (
                            <SuccessStep onComplete={handleCompleteFlow}/>
                        )}
                    </div>
                </section>
            </div>
        </Fragment>
    );
}
