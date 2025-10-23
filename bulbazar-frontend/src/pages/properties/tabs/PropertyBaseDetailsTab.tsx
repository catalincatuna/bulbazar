import {useLanguage} from "@/contexts/language.context.tsx";
import {useNavigate} from "react-router-dom";
import {useEffect, useState} from "react";
import { Property, UserSubscriptionStatus } from "@/model/property.ts";
import {PropertyService} from "@/services/PropertyService.ts";
import {toast} from "sonner";
import LoadingScreen from "@/components/layout/LoadingScreen.tsx";
import {AlertTriangle, Copy, MoreVertical, Phone, Trash2, Upload} from "lucide-react";
import {Button} from "@/components/ui/button.tsx";
import {Label} from "@/components/ui/label.tsx";
import {Input} from "@/components/ui/input.tsx";
import {Textarea} from "@/components/ui/textarea.tsx";
import PhoneVerificationModal from "@/components/PhoneVerificationModal.tsx";
import {Constants} from "@/core/constants.ts";
import {cn} from "@/lib/utils.ts";
import {EventService, EventType} from "@/core/event.service.ts";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import ConfirmDialogService from "@/components/confirm-dialog/ConfirmDialogService.ts";
import {Controller, useForm} from "react-hook-form";
import PropertyConfigStrength, { CalculatePropertyConfigStrength, PropertyWarningWLink } from "@/components/property/PropertyConfigStrength";
import LanguageSelector from "@/pages/properties/components/LanguageSelector.tsx";
import { LanguageCode } from "@bulbazar/libs";

type FormValues = {
    title: string;       // maps to property.name
    address: string;     // maps to property.address
    description: string; // maps to property.description
    defaultLanguage: string;
};

const SubscriptionStatusLabels: Record<any, string> = {
    active: 'propertyStatus.active',
    inactive: 'propertyStatus.inactive',
    canceled: 'propertyStatus.canceled',
    expired: 'propertyStatus.expired'
}

const PropertyBaseDetailsTab = ({ property, handleTabChange, onPropertyUpdated }: { property: Property, handleTabChange: (tab: string) => void, onPropertyUpdated: (property: Property) => void }) => {
    const {t} = useLanguage();
    const navigate = useNavigate();
    const [showPhoneModal, setShowPhoneModal] = useState(false);
    const [creditsWarning, setCreditsWarning] = useState(false); // keep if you set it elsewhere
    const [strength, setStrength] = useState(0);
    const [warnings, setWarnings] = useState<PropertyWarningWLink[]>([]);

    // Local (non-RHF) state for phone display only
    const [hostPhoneNumber, setHostPhoneNumber] = useState<string>("");
    const [phoneNumber, setPhoneNumber] = useState<string | null | undefined>(undefined);

    useEffect(() => {
        PropertyService.getPropertyPhoneNumber(property._id).then(response => {
            setPhoneNumber(response);
        }, error => {
            setPhoneNumber(null);
        })
    }, []);

    // --- RHF setup for title, address, description ---
    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors, isSubmitting, isDirty },
        reset,
    } = useForm<FormValues>({
        mode: "onBlur",
        defaultValues: {
            title: "",
            address: "",
            description: "",
            defaultLanguage: undefined
        }
    });

    useEffect(() => {
        if (!property) return;

        // Initialize RHF fields from the property
        reset({
            title: property.name || "",
            address: property.address || "",
            description: (property as any).description || "",
            defaultLanguage: property.defaultLanguage
        });

        const { strength, warnings } = CalculatePropertyConfigStrength(property);
        setStrength(strength);
        setWarnings(warnings as PropertyWarningWLink[]);    

        // Initialize local phone field (outside RHF)
        setHostPhoneNumber((property as any).hostPhoneNumber || "");
    }, [property, reset]);

    const onSubmit = async (values: FormValues) => {
        if (!property?._id) return;

        const patch: Partial<Property> = {
            name: values.title,
            address: values.address,
            defaultLanguage: values.defaultLanguage as LanguageCode,
            // keep sending description if your backend supports it
            ...(values.description !== undefined ? { description: values.description as any } : {}),
            // hostPhoneNumber is managed separately via the modal; not included here
        };

        try {
            const updatedProperty = await PropertyService.patchProperty(property._id, patch);
            toast.success(t('propertyDetails.detailsUpdated'));
            onPropertyUpdated(updatedProperty);
        } catch (error) {
            toast.error(t('propertyDetails.detailsUpdateFailed'));
        }




    };

    if (!property) return <LoadingScreen/>;

    const onImageUploaded = async (file: File) => {
        await PropertyService.updatePropertyImage(property._id, file);
        // Optionally refresh the property in parent/context if needed
    };

    const showActivateModal = () => {
        EventService.emit(EventType.ACTIVATE_PROPERTY, property);
    };

    const deleteProperty = () => {
        ConfirmDialogService.open({
            title: 'Delete Property',
            description: 'Are you sure you want to delete this property?',
            confirmCallback: () => {
                PropertyService.deleteProperty(property._id).then(() => {
                    navigate('/properties');
                    toast.success('The Property was deleted with success');
                })
            }
        })
    };

    const copyPhoneNumber = () => {
        if (phoneNumber) {
            navigator.clipboard.writeText(phoneNumber);
            toast.success("Phone number copied", {position: 'bottom-center'});
        }
    };

    return (
        <div>
            <div className="max-w-3xl grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
                {/* Left: Image and meta info */}
                <div className="w-full h-auto relative">
                    <label htmlFor="imageUpload" className="block group relative cursor-pointer">
                        <img
                            src={property.thumbnail?.url || Constants.PROPERTY_IMAGE_PLACEHOLDER}
                            alt="Property Cover"
                            className="rounded-lg w-full object-cover aspect-[4/3] transition-opacity duration-300 group-hover:opacity-70"
                        />

                        {/* Status Tag */}
                        <span
                            className={cn(
                                'absolute top-2 right-2 px-4 py-0.5 text-xs rounded-full text-white',
                                {
                                    'bg-green-600': property.subscriptionStatus === 'active',
                                    'bg-gray-500': property.subscriptionStatus === 'grace_period' || property.subscriptionStatus === 'scheduled_cancel',
                                    'bg-red-600': property.subscriptionStatus === 'ended'
                                }
                            )}
                        >
                            {t(SubscriptionStatusLabels[property.subscriptionStatus as UserSubscriptionStatus])}
            </span>

                        {/* Overlay Icon */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black bg-opacity-40 rounded-lg">
                            <Upload className="w-8 h-8 text-white"/>
                        </div>
                    </label>

                    {/* Hidden file input */}
                    <input
                        id="imageUpload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                                onImageUploaded(e.target.files[0]);
                            }
                        }}
                    />

                    <div className="mt-2 space-y-1">
                        <div className="flex justify-between">
                            <p className="text-lg mb-2 font-semibold flex-grow line-clamp-2">
                                {property?.name || t('propertyDetails.unnamedProperty')}
                            </p>
                            <DropdownMenu modal={false}>
                                <DropdownMenuTrigger asChild>
                                    <button className="text-neutral-500 hover:text-neutral-700 transition">
                                        <MoreVertical className="w-5 h-5"/>
                                    </button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                        onClick={deleteProperty}
                                        className="text-red-600 focus:text-red-700"
                                    >
                                        <Trash2 className="w-4 h-4 mr-2"/>
                                        {t('propertyDetails.deleteProperty')}
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>

                        <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg h-[68px]">
                            <div>
                                <span className="text-sm text-muted-foreground block">{t('propertyDetails.customerPhone')}:</span>
                                {phoneNumber === undefined && 'Loading...'}
                                {phoneNumber !== undefined && <span className="font-semibold text-primary">{phoneNumber || t('propertyDetails.unallocated')}</span>}
                            </div>
                            {phoneNumber &&
                                <Button size="sm" variant="ghost" onClick={copyPhoneNumber}>
                                    <Copy className="h-4 w-4"/>
                                </Button>
                            }
                        </div>

                        {(property.subscriptionStatus !== "active" || true) && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="mt-2"
                                onClick={showActivateModal}
                            >
                                {t('propertyDetails.activateProperty')}
                            </Button>
                        )}
                        <div className="py-4">
                            <PropertyConfigStrength strength={strength} warnings={warnings} handleTabChange={handleTabChange} />
                        </div>

                        {creditsWarning && (
                            <div className="mt-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-yellow-600"/>
                                <span className="text-sm text-yellow-800">
                  {t('propertyDetails.lowCreditLevel')}
                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: RHF form for title, address, description + phone block outside RHF */}
                <div className="md:col-span-2 space-y-4">
                    <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        {/* Title */}
                        <div className="grid gap-2">
                            <Label htmlFor="title">{t('propertyDetails.propertyName')}</Label>
                            <Input
                                id="title"
                                placeholder={t('propertyDetails.propertyNamePlaceholder')}
                                {...register("title", {
                                    required: t("wizard.validation.nameTooShort"),
                                    minLength: { value: 3, message: t("wizard.validation.nameTooShort") },
                                    maxLength: { value: 60, message: t("wizard.validation.nameTooLong") },
                                })}
                                hasError={!!errors.title}
                            />
                            {errors.title && (
                                <p className="input-error">{errors.title.message}</p>
                            )}
                        </div>

                        {/* Address */}
                        <div className="grid gap-2">
                            <Label htmlFor="address">{t('propertyDetails.address')}</Label>
                            <Textarea
                                id="address"
                                placeholder={t('propertyDetails.addressPlaceholder')}
                                {...register("address", {
                                    required: t("wizard.validation.addressTooShort"),
                                    minLength: { value: 3, message: t("wizard.validation.addressTooShort") },
                                    maxLength: { value: 120, message: t("wizard.validation.addressTooLong") },
                                })}
                                hasError={!!errors.address}
                            />
                            {errors.address && (
                                <p className="input-error">{errors.address.message}</p>
                            )}
                        </div>

                        {/* Description */}
                        <div className="grid gap-2">
                            <Label htmlFor="description">{t('propertyDetails.description') ?? "Description"}</Label>
                            <Textarea
                                id="description"
                                placeholder={t('propertyDetails.descriptionPlaceholder') ?? "Describe the property"}
                                {...register("description", {
                                    maxLength: { value: 1000, message: "Max 1000 characters" }
                                })}
                            />
                            {errors.description && (
                                <p className="text-sm text-red-500">{errors.description.message}</p>
                            )}
                        </div>

                        {/* Phone (NOT part of RHF) */}
                        <div className="grid gap-2">
                            <Label htmlFor="hostPhoneNumber">{t('propertyDetails.hostPhoneNumber')}</Label>
                            <div className="flex items-center gap-2">
                                <div className="relative w-full">
                                    <Phone
                                        className={cn(
                                            'absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4',
                                            hostPhoneNumber ? 'text-success-dark' : 'text-gray-700'
                                        )}
                                    />
                                    <Input
                                        id="hostPhoneNumber"
                                        value={hostPhoneNumber}
                                        disabled
                                        placeholder={t('propertyDetails.noPhoneSet')}
                                        className={cn(
                                            "pl-8 pr-10",
                                            !hostPhoneNumber
                                                ? "border-yellow-500 text-yellow-800 bg-yellow-50"
                                                : "border-success-border bg-success-light text-success-800 font-medium"
                                        )}
                                        readOnly
                                    />
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                        {!hostPhoneNumber ? (
                                            <span className="text-yellow-500">⚠️</span>
                                        ) : (
                                            <div className="w-5 h-5 rounded-full bg-success-500 flex items-center justify-center text-white text-xs font-bold">
                                                ✓
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <Button variant="secondary" type="button" onClick={() => setShowPhoneModal(true)}>
                                    {hostPhoneNumber ? t('propertyDetails.change') : t('propertyDetails.set')}
                                </Button>
                            </div>
                            <p
                                style={{marginTop: -6, fontSize: 12}}
                                className={cn("text-sm text-muted-foreground", !hostPhoneNumber ? 'text-yellow-600' : 'text-success')}
                            >
                                {t('propertyDetails.hostPhoneNumberDescription')}
                            </p>

                            {showPhoneModal && (
                                <PhoneVerificationModal
                                    property={property}
                                    onClose={() => setShowPhoneModal(false)}
                                    onVerified={(newPhone: string) => {
                                        setHostPhoneNumber(newPhone);
                                        setShowPhoneModal(false);
                                        toast.success(t('propertyDetails.phoneUpdated'));
                                        // If you also want to persist immediately:
                                        // PropertyService.patchProperty(property._id, { hostPhoneNumber: newPhone });
                                    }}
                                />
                            )}
                        </div>

                        <LanguageSelector
                            value={watch("defaultLanguage")}
                            onChange={(code) => setValue("defaultLanguage", code, { shouldDirty: true })}
                            label={t?.('propertyDetails.assistantDefaultLanguage')}
                        />

                        <div className="flex pt-4 justify-between w-full">
                            <Button type="submit" disabled={isSubmitting || !isDirty}>
                                {isSubmitting ? t('common.saving') : t('common.save')}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default PropertyBaseDetailsTab;
