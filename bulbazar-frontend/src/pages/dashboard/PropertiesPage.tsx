import {useProperty} from '@/contexts/property.context';
import {Building, Home, Phone, Zap} from 'lucide-react';
import {Plus} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Card, CardContent} from "@/components/ui/card.tsx";
import {PropertyCard} from "@/pages/dashboard/PropertyCard.tsx";
import {useLanguage} from "@/contexts/language.context.tsx";
import {useEffect, useState} from "react";
import {Property} from "@/model/property.ts";
import {PropertyService} from "@/services/PropertyService.ts";
import LoadingScreen from "@/components/layout/LoadingScreen.tsx";
import {EventService, EventType} from "@/core/event.service.ts";

const PropertiesPage = () => {
    const {t} = useLanguage();
    const [properties, setProperties] = useState<Property[] | undefined>(undefined);

    useEffect(() => {
        PropertyService.getProperties().then(properties => setProperties(properties));
    }, []);

    if (properties === undefined) {
        return <LoadingScreen/>;
    }

    const openCreateProperty = () => {
        EventService.emit(EventType.OPEN_CREATE_PROPERTY);
    }

    return (
        <div className="mt-2 mb-6">
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-800 mb-6">
                {t('common.properties')}
            </h1>
            {/* Properties Grid */}
            {properties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {properties.map((property) => (
                        <PropertyCard
                            key={property._id}
                            property={property}
                            // onEdit={handleEditProperty}
                            // onActivate={handleActivateProperty}
                            // onCall={handleTestCall}
                        />
                    ))}
                </div>
            ) : (
                <Card className="p-12 text-center">
                    <CardContent>
                        <Home className="h-16 w-16 text-muted-foreground mx-auto mb-4"/>
                            <h3 className="text-lg font-semibold mb-2">{t('properties.noPropertiesYet')}</h3>
                        <p className="text-muted-foreground mb-6">
                                {t('properties.getStartedDescription')}
                        </p>
                        <Button size="lg" onClick={openCreateProperty}>
                            <Plus className="h-4 w-4 mr-2"/>
                                {t('properties.addFirstProperty')}
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default PropertiesPage;
