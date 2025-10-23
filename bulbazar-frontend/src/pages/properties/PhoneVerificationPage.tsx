import PhoneVerificationContent from "@/components/PhoneVerificationContent";
import { Property } from "@/model/property";

export default function PhoneVerificationPage() {
    return (
        <div className="p-4 max-w-md mx-auto">
            <PhoneVerificationContent
                onVerified={(phone) => {
                    console.log("Phone verified:", phone);
                }} property={{} as Property} />
        </div>
    );
}
