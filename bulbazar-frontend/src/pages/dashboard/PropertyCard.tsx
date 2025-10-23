import {Button} from '@/components/ui/button';
import {Card, CardContent, CardHeader} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Copy, MapPin, Phone, Settings} from 'lucide-react';
import {Property, UserSubscriptionStatus} from '@/model/property';
import {useNavigate} from "react-router-dom";
import {useLanguage} from "@/contexts/language.context.tsx";
import {toast} from "sonner";
import {Constants} from "@/core/constants.ts";
import {cn} from "@/lib/utils.ts";
import {EventService, EventType} from "@/core/event.service.ts";
import {CalculatePropertyConfigStrength, PropertyConfigStrengthBadge} from '@/components/property/PropertyConfigStrength';
import {useEffect, useState} from "react";
import {PropertyService} from "@/services/PropertyService.ts";

interface PropertyCardProps {
    property: Property;
    onActivate?: (property: Property) => void;
    onCall?: (property: Property) => void;
}

const SubscriptionStatusLabels = {
    [UserSubscriptionStatus.Active]: 'propertyStatus.active',
    [UserSubscriptionStatus.GracePeriod]: 'propertyStatus.gracePeriod',
    [UserSubscriptionStatus.ScheduledCancel]: 'propertyStatus.canceled',
    [UserSubscriptionStatus.Ended]: 'propertyStatus.expired'
}

export function PropertyCard({property}: PropertyCardProps) {
    const navigate = useNavigate();
    const {t} = useLanguage();
    const [phoneNumber, setPhoneNumber] = useState<string | null | undefined>(undefined);

    useEffect(() => {
        PropertyService.getPropertyPhoneNumber(property._id).then(response => {
            setPhoneNumber(response);
        }, error => {
            setPhoneNumber(null);
        })
    }, []);

    const copyPhoneNumber = () => {
        if (phoneNumber) {
            navigator.clipboard.writeText(phoneNumber);
            toast.success(t("propertyCard.phoneNumberCopied"), { position: 'bottom-center' });
        }
    };

    const activateProperty = () => {
        EventService.emit(EventType.ACTIVATE_PROPERTY, property);
    }

    const navigateToPropertyEdit = () => {
        navigate(property._id);
    }

    const navigateToTestAssistant = () => {
        navigate(`${property._id}/test`)
    }
    const { strength, warnings } = CalculatePropertyConfigStrength(property);

    const isActive = property.subscriptionStatus === 'active';
    const isSuspended = property.subscriptionStatus === UserSubscriptionStatus.GracePeriod;

    return (
        <Card className="overflow-hidden hover:shadow-xl transition-shadow">
            <CardHeader className={cn("pb-2 h-[140px]", isActive && "border-t-success border-t-4", isSuspended && "border-t-amber-300 border-t-4")}>
                <div className="flex flex-col h-full gap-1">

                    {/* Title + Badge on one line */}
                    <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-lg text-card-foreground truncate pr-2" title={property.name}>
                            {property.name}
                        </h3>
                        <Badge
                            className={cn("mt-[4px]", isSuspended && 'bg-amber-400')}
                            variant={property.subscriptionStatus === 'active' ? 'success' : 'disabled'}
                        >
                            {t(SubscriptionStatusLabels[property.subscriptionStatus!] || 'propertyStatus.empty')}
                        </Badge>
                    </div>

                    {/* Address (full width below) */}
                    <div className="flex text-muted-foreground text-sm flex-grow items-center">
                        <div className="flex flex-row items-start gap-1" title={property.address}>
                            <MapPin className="h-4 w-4 flex-shrink-0 mt-[2px]"/>
                            <p className="line-clamp-2">{property.address}</p>
                        </div>
                    </div>

                </div>
            </CardHeader>

            <CardContent className="space-y-4">
                {/* Property Image */}
                <div className="aspect-video rounded-lg bg-muted overflow-hidden relative">
                    <img
                        src={property.thumbnail?.url || Constants.PROPERTY_IMAGE_PLACEHOLDER}
                        alt={property.name}
                        onClick={navigateToPropertyEdit}
                        className="w-full h-full object-cover"
                    />
                    {/* Configuration Strength Badge - Bottom Right */}
                    <div className="absolute bottom-2 right-2">
                        <PropertyConfigStrengthBadge
                            strength={strength}
                            warnings={warnings}
                        />
                    </div>
                </div>

                {/* Phone Numbers */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm gap-2">
                        <span className="text-muted-foreground">{t('propertyCard.hostPhone')}</span>
                        <span className="font-medium">{property.hostPhoneNumber}</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-primary/5 rounded-lg h-[68px]">
                        <div>
                            <span className="text-sm text-muted-foreground block">{t('propertyCard.customerPhone')}</span>
                            {phoneNumber === undefined && 'Loading'}
                            {phoneNumber !== undefined && <span className="font-semibold text-primary">{phoneNumber || t('propertyCard.unallocated')}</span>}

                        </div>
                        {phoneNumber &&
                            <Button size="sm" variant="ghost" onClick={copyPhoneNumber}>
                                <Copy className="h-4 w-4"/>
                            </Button>
                        }
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2 flex-col">
                    <div className="flex gap-2 w-full">
                        <Button variant="outline" size="sm" onClick={navigateToPropertyEdit} className="flex-1">
                            <Settings className="h-4 w-4 mr-1"/>
                            {t('propertyCard.configure')}
                        </Button>

                        {!isActive && <Button size="sm" onClick={activateProperty} className="flex-1">
                            {t('propertyCard.activate')}
                        </Button>
                        }
                    </div>
                    <div className="flex gap-2 w-full">
                        <Button variant="link" size="sm" onClick={navigateToTestAssistant} className="flex-1">
                            <Phone className="h-4 w-4 mr-1"/>
                            {t('propertyCard.testAssistant')}
                        </Button>
                    </div>


                    {/*{isActive ? (*/}
                    {/*    <Button size="sm" onClick={() => onCall(property)} className="flex-1">*/}
                    {/*        <PhoneCall className="h-4 w-4 mr-2" />*/}
                    {/*        Test Call*/}
                    {/*    </Button>*/}
                    {/*) : (*/}
                    {/*
                    {/*)}*/}
                </div>
            </CardContent>
        </Card>
    );
}