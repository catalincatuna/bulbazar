import {axiosInstance} from '@/lib/axios.config.ts';
import {ExternalPropertyDetails} from '@/model/external-property-details.ts';

export class PhoneVerificationService {

    public static async startPhoneVerification(phoneNumber: string): Promise<ExternalPropertyDetails> {
        const response = await axiosInstance.post<ExternalPropertyDetails>(`/phone-verification/start`, {phoneNumber});
        return response.data;
    }


}
