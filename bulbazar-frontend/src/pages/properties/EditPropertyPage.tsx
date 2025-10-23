import {useState, useRef, useEffect} from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/contexts/language.context";
import {useNavigate, useParams} from "react-router-dom";
import {Property} from "@/model/property.ts";
import {PropertyService} from "@/services/PropertyService.ts";
import LoadingScreen from "@/components/layout/LoadingScreen.tsx";
import {ArrowLeft, MapPin, Phone, ShieldCheck, SquareMenu, Wifi} from "lucide-react";
import PropertyBaseDetailsTab from "@/pages/properties/tabs/PropertyBaseDetailsTab.tsx";
import PropertyRulesTab from "@/pages/properties/tabs/PropertyRulesTab.tsx";
import PropertyFacilitiesTab from "@/pages/properties/tabs/PropertyFacilitiesTab.tsx";
import PropertyTestTab from "@/pages/properties/tabs/PropertyTestTab.tsx";
import PropertyInstructionsTab from "@/pages/properties/tabs/PropertyInstructionsTab.tsx";

const tabsClassName = "relative bg-transparent hover:bg-gray-50 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent rounded-none px-8 py-2"
const allowedTabs = ['details', 'rules', 'facilities', 'instructions', 'test'];
const defaultTab = 'details';
const showTabIcons = true;

const EditPropertyPage = () => {
    const { id, tab } = useParams<{ id: string, tab?: string }>();
    const { t } = useLanguage();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(tab && allowedTabs.includes(tab) ? tab : defaultTab);

    const [property, setProperty] = useState<Property>();

    useEffect(() => {
        // Ensure tab is valid
        if (!tab || !allowedTabs.includes(tab)) {
            navigate(`/properties/${id}/${defaultTab}`, { replace: true });
        } else if (tab !== activeTab) {
            setActiveTab(tab);
        }
    }, [tab, id]);

    useEffect(() => {
        if (!id) return;

        PropertyService.getProperty(id).then((property) => {
            setProperty(property);
        });
    }, [id]);

    const navigateToProperties = () => navigate('/properties');

    const handleTabChange = (newTab: string) => {
            setActiveTab(newTab);
            navigate(`/properties/${id}/${newTab}`);
    }

    const handlePropertyUpdate = (updatedProperty: Property) => {
        setProperty(updatedProperty);
    }

    const handleRulesUpdate = (updatedProperty: Property) => {
        setProperty(updatedProperty);
    }

    const handleFacilitiesUpdate = (updatedProperty: Property) => {
        setProperty(updatedProperty);
    }

    const handleInstructionsUpdate = (updatedProperty: Property) => {
        setProperty(updatedProperty);
    }

    if (!property) {
        return <LoadingScreen/>
    }

    return (
        <div className="h-100">
            <div className="flex items-center justify-between my-6">
                <div className="flex items-center gap-3">
                    <button onClick={navigateToProperties} className="text-neutral-500 hover:text-neutral-700 transition">
                        <ArrowLeft className="w-5 h-5"/>
                    </button>
                    <h1 className="text-3xl font-semibold tracking-tight text-neutral-800">
                        {property?.name}
                        {/*{t('common.configureProperty')}*/}
                    </h1>
                </div>
            </div>
            <Tabs value={activeTab} className="space-y-6" onValueChange={handleTabChange}>
                <TabsList className="bg-transparent w-full p-0 border-b border-border flex justify-start relative">
                    <TabsTrigger value="details" className={tabsClassName}>
                        {showTabIcons && <MapPin className="w-4 h-4 mr-2" />}
                        {t('sidebar.baseDetails')}
                    </TabsTrigger>
                    <TabsTrigger value="rules" className={tabsClassName}>
                        {showTabIcons && <ShieldCheck className="w-4 h-4 mr-2" />}
                        {t('sidebar.rules')}
                    </TabsTrigger>
                    <TabsTrigger value="facilities" className={tabsClassName}>
                        {showTabIcons && <Wifi className="w-4 h-4 mr-2" />}
                        {t('sidebar.facilities')}
                    </TabsTrigger>
                    <TabsTrigger value="instructions" className={tabsClassName}>
                        {showTabIcons && <SquareMenu className="w-4 h-4 mr-2" />}
                        {t('sidebar.instructions')}
                    </TabsTrigger>
                    <TabsTrigger value="test" className={tabsClassName}>
                        {/* FREE Badge */}
                        <div className="absolute -top-1 -right-2 bg-success text-white uppercase text-[10px] px-2 py-0 rounded-full shadow-sm" style={{lineHeight: '16px'}}>
                            {t('common.free')}
                        </div>
                        {showTabIcons && <Phone className="w-4 h-4 mr-2" />}
                        {t('sidebar.testAssistant')}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-6">
                    <PropertyBaseDetailsTab property={property} handleTabChange={handleTabChange} onPropertyUpdated={handlePropertyUpdate} />
                </TabsContent>

                <TabsContent value="rules" className="space-y-6">
                    <PropertyRulesTab property={property} onRulesUpdated={handleRulesUpdate}/>
                </TabsContent>

                <TabsContent value="facilities" className="space-y-6">
                    <PropertyFacilitiesTab property={property} onFacilitiesUpdated={handleFacilitiesUpdate}/>
                </TabsContent>

                <TabsContent value="instructions" className="space-y-6">
                    <PropertyInstructionsTab property={property} onInstructionsUpdated={handleInstructionsUpdate}/>
                </TabsContent>

                <TabsContent value="test" className="flex justify-center">
                    <PropertyTestTab property={property} isActive={activeTab === 'test'} />
                </TabsContent>

            </Tabs>
        </div>
    );
};

export default EditPropertyPage;
