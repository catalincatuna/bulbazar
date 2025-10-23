import { useProperty } from "@/contexts/property.context";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { loadStripe } from "@stripe/stripe-js";
import LoadingScreen from "@/components/layout/LoadingScreen";
import { PropertyService } from '@/services/PropertyService.ts';
import { useLanguage } from '@/contexts/language.context';
import { Input } from "@/components/ui/input";
import {ServerError} from "@/core/server-error.ts";
import {Constants} from "@/core/constants.ts";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY!);

export default function PropertyActivationPage() {
    const { t } = useLanguage();
    const { selectedProperty } = useProperty();
    const navigate = useNavigate();
    const [isLoading, setLoading] = useState(false);
    const [showInvitationInput, setShowInvitationInput] = useState(false);
    const [invitationCode, setInvitationCode] = useState('');
    const [invitationError, setInvitationError] = useState('');

    useEffect(() => {
        if (!selectedProperty) {
            navigate("/properties");
        }
    }, [selectedProperty]);

    if (!selectedProperty) return <LoadingScreen />;

    const plan = {
        name: t('activation.standardPlan'),
        price_cents: 1999,
        currency: "EUR",
        tax_percent: 0.19,
    };

    const handleSubscribe = async () => {
        try {
            setLoading(true);
            const { url } = await PropertyService.createPaymentSession(selectedProperty._id);
            if (url) window.location.href = url;
        } catch (err: any) {
            toast.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleInvitationSubmit = async () => {
        setInvitationError('');
        try {
            setLoading(true);
            await PropertyService.activatePropertyWithInvitation(selectedProperty._id, invitationCode);
            toast.success(t('activation.invitationSuccess'));
            navigate(`/properties/${selectedProperty._id}/details`);
        } catch (err: ServerError | any) {
            if (err.status === Constants.BUSINESS_ERROR) {
                setInvitationError(t(err.code));
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <div>This is the activation page on mobile</div>
    );
}
