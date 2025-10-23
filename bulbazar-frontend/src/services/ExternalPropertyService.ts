import {axiosInstance} from '@/lib/axios.config.ts';
import {ExternalPropertyDetails} from '@/model/external-property-details.ts';

export class ExternalPropertyService {

    public static async getPropertyDetailsByUrl(url: string): Promise<ExternalPropertyDetails> {
        const response = await axiosInstance.get<ExternalPropertyDetails>(`/external-properties/fetch`, {params: {url}});
        return response.data;
    }


}
