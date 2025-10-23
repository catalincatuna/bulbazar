import { Label } from "@/components/ui/label.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";
import { ChangeEvent, useEffect, useState } from "react";
import { CreatePropertyRequest } from "@/model/create-property-request.ts";
import { Textarea } from "@/components/ui/textarea.tsx";
import { useLanguage } from "@/contexts/language.context";
import { PropertyService } from "@/services/PropertyService.ts";
import { Property } from "@/model/property.ts";
import { Loader2 } from "lucide-react";

interface MainDetailsStepProps {
    request: CreatePropertyRequest;
    onPropertyChange: (property: CreatePropertyRequest) => void;
    onBack: () => void;
    onCreateSuccess: (data: Property) => void;
}

export function MainDetailsStep({
                                    request,
                                    onPropertyChange,
                                    onBack,
                                    onCreateSuccess,
                                }: MainDetailsStepProps) {
    const { t } = useLanguage();
    const [imagePreview, setImagePreview] = useState<string>("");
    const [errors, setErrors] = useState<{ [key: string]: string }>({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (request.externalImageUrl) {
            setImagePreview(request.externalImageUrl);
            return;
        }
        if (!request.image) {
            return;
        }
        const objectUrl = URL.createObjectURL(request.image);
        setImagePreview(objectUrl);

        // free memory when ever this component is unmounted
        return () => URL.revokeObjectURL(objectUrl);
    }, [request]);

    const validate = () => {
        const newErrors: { [key: string]: string } = {};

        if (!request.name || request.name.trim().length < 3) {
            newErrors.name = "wizard.validation.nameTooShort";
        }

        if (!request.address || request.address.trim().length < 3) {
            newErrors.address = "wizard.validation.addressTooShort";
        }

        if (request.description && request.description.trim().length > 1000) {
            newErrors.description = "wizard.validation.descriptionTooLong";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const saveProperty = async () => {
        if (submitting) return; // guard double click
        if (!validate()) return;

        try {
            setSubmitting(true);
            const response = await PropertyService.createProperty({ ...request, image: null });
            const imageUrl = (request as any).image || request.externalImageUrl;
            // if (imageUrl) {
            //     await PropertyService.updatePropertyImage(response._id, imageUrl);
            // }
            onCreateSuccess(response);
        } catch (e) {
            // Optionally: surface a toast here
            console.error("Failed to create property", e);
        } finally {
            setSubmitting(false);
        }
    };

    const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        request.image = file;
        request.externalImageUrl = undefined; // delete the external image if any
        onPropertyChange({ ...request });
    };

    const onChange = (attribute: string, value: any) => {
        // @ts-ignore
        request[attribute] = value;
        onPropertyChange(request);
    };

    return (
        <div className="flex flex-col w-full justify-between">
            <div className="flex flex-col md:flex-row gap-6">
                <div className="w-full md:w-1/3">
                    {/* Image or Placeholder */}
                    <div className="aspect-[4/3]">
                        {imagePreview ? (
                            <img
                                src={imagePreview}
                                alt={request.name || "Property"}
                                className="w-full h-full rounded-lg object-cover"
                            />
                        ) : (
                            <div className="w-full h-full aspect-square bg-muted rounded-lg flex items-center justify-center">
                                <span className="text-muted-foreground text-sm">{t("wizard.noImage")}</span>
                            </div>
                        )}
                    </div>

                    {/* Upload Controls */}
                    <div className="mt-2 space-y-1 text-center">
                        <Label htmlFor="createImageUpload" className="text-sm font-medium cursor-pointer text-blue-500">
                            {t("wizard.changeCoverImage")}
                        </Label>
                        <Input id="createImageUpload" type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                    </div>
                </div>

                {/* Right: Name and Address */}
                <div className="w-full md:w-2/3 space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="propertyName">{t("wizard.propertyName")}</Label>
                        <Input
                            id="propertyName"
                            value={request.name || ""}
                            onChange={(e) => onChange("name", e.target.value)}
                            placeholder={t("wizard.propertyNamePlaceholder")}
                            className={errors.name ? "input-error" : ""}
                            disabled={submitting}
                        />
                        {errors.name && <p className="text-sm text-red-500">{t(errors.name)}</p>}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="propertyAddress">{t("wizard.address")}</Label>
                        <Input
                            id="propertyAddress"
                            value={request.address || ""}
                            onChange={(e) => onChange("address", e.target.value)}
                            placeholder={t("wizard.addressPlaceholder")}
                            className={errors.address ? "input-error" : ""}
                            disabled={submitting}
                        />
                        {errors.address && <p className="text-sm text-red-500">{t(errors.address)}</p>}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="propertyDescription">{t("wizard.description")}</Label>
                        <Textarea
                            id="propertyDescription"
                            value={request.description || ""}
                            onChange={(e) => onChange("description", e.target.value)}
                            placeholder={t("wizard.descriptionPlaceholder")}
                            className={errors.description ? "min-h-[150px] input-error" : "min-h-[150px]"}
                            disabled={submitting}
                        />
                        {errors.description && <p className="text-sm text-red-500">{t(errors.description)}</p>}
                    </div>
                </div>
            </div>

            <div className="wizard-footer">
                <Button variant="outline" onClick={onBack} disabled={submitting}>
                    {t("wizard.back")}
                </Button>
                <Button className="btn-primary" disabled={submitting || !request.name || !request.address} onClick={saveProperty}>
                    {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {submitting ? t("common.saving") : t("common.continue")}
                </Button>
            </div>
        </div>
    );
}