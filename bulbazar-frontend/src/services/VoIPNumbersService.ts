import { axiosInstance } from "@/lib/axios.config";
import { VoipNumber } from "@/model/voip-number"; // adjust path as needed

export class VoIPNumbersService {
    public static async getAll(filters?: {
        phone?: string;
        country?: string;
        provider?: string;
    }): Promise<VoipNumber[]> {
        const response = await axiosInstance.get<VoipNumber[]>("/admin/voip-numbers", {
            params: filters,
        });
        return response.data;
    }

    public static async create(data: {
        phone: string;
        country: string;
        provider: string;
    }): Promise<VoipNumber> {
        const response = await axiosInstance.post<VoipNumber>("/admin/voip-numbers", data);
        return response.data;
    }

    public static async delete(phone: string): Promise<void> {
        await axiosInstance.delete(`/admin/voip-numbers/${phone}`);
    }

    public static async deallocate(phone: string): Promise<VoipNumber> {
        const response = await axiosInstance.post<VoipNumber>(`/admin/voip-numbers/${phone}/deallocate`);
        return response.data;
    }
}
