import { Dialog, DialogContent } from "@/components/ui/dialog";
import PhoneVerificationContent from "./PhoneVerificationContent";
import { Property } from "@/model/property";

export default function PhoneVerificationModal({ property, onClose, onVerified }: { property: Property, onClose: () => void, onVerified: (phoneNumber: string) => void }) {
    return (
        <Dialog open onOpenChange={onClose} >
            <DialogContent className="sm:max-w-sm" onInteractOutside={(e) => e.preventDefault()}>
                <PhoneVerificationContent property={property} onVerified={onVerified} onCancel={onClose} />
            </DialogContent>
        </Dialog>
    );
}
