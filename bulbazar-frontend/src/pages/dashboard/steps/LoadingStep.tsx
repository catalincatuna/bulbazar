import { useLanguage } from '@/contexts/language.context';
import {useEffect} from "react";
import RollingLoading from "@/components/loading/loading.tsx";
import {ExternalPropertyDetails} from "@/model/external-property-details.ts";
import {ExternalPropertyService} from "@/services/ExternalPropertyService.ts";
import {toast} from "sonner";

interface LoadingStateProps {
    url: string;
    onError?: () => void;
    onExternalPropertyFetched: (property: ExternalPropertyDetails) => void;
}

export function LoadingStep({ url, onError, onExternalPropertyFetched }: LoadingStateProps) {
    const { t } = useLanguage();

    const fetchExternalProperty = async (url: string) => {
        try {
            const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('Request timeout after 45 seconds')), 45000);
            });

            const externalData = await Promise.race([
                ExternalPropertyService.getPropertyDetailsByUrl(url),
                timeoutPromise
            ]) as ExternalPropertyDetails;

            onExternalPropertyFetched(externalData);
        } catch (error) {
            toast.error((error as Error).message);
            onError?.();
        }
    }

    useEffect(() => {
        fetchExternalProperty(url);
    }, [url]);

    return (
        <div className="space-y-6">
            <RollingLoading loop={false}
                              messages={[
                                  t("wizard.collectingListingDetails"),
                                  t("wizard.fetchingPhotos"),
                                  t("wizard.analyzingAmenities"),
                                  t("wizard.applyingRules"),
                                  t("wizard.almostDone"),
                              ]}
                              />
        </div>
    );
}
