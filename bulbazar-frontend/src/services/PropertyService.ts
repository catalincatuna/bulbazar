import { axiosInstance } from "@/lib/axios.config";
import { Property } from "@/model/property";
import {CreatePropertyRequest} from '@/model/create-property-request.ts';
import { LiveSessionMainInfo } from "@/pages/dashboard/PropertyCallsHistoryPage";
import { LiveSessionAnalytics } from "@/pages/dashboard/calls/CallAnalytics";

export class PropertyService {
    public static async getProperties(): Promise<Property[]> {
        const response = await axiosInstance.get<Property[]>(`/properties`);
        return response.data;
    }

    public static async getProperty(id: string): Promise<Property> {
        const response = await axiosInstance.get<Property>(`/properties/${id}`);
        return response.data;
    }

    public static async getPropertyPhoneNumber(id: string): Promise<string | null> {
        const response = await axiosInstance.get<string | null>(`/properties/${id}/phone-number`);
        return response.data;
    }


    public static async createProperty(request: CreatePropertyRequest): Promise<Property> {
        const response = await axiosInstance.post<Property>(`/properties`, request);
        return response.data;
    }

    public static async deleteProperty(id: string): Promise<void> {
        const response = await axiosInstance.delete<void>(`/properties/${id}`);
    }

    public static async activatePropertyWithInvitation(propertyId: string, code: string): Promise<void> {
        await axiosInstance.post<void>(`/properties/${propertyId}/activate-invitation`, {code});
    }

    public static async updatePropertyImage(propertyId: string, image: File): Promise<Property> {
        const formData = new FormData();
        formData.append('file', image);

        const updatedProperty = await axiosInstance.post<Property>(`/properties/${propertyId}/image`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return updatedProperty.data;
    }

    public static async createPaymentSession(propertyId: string): Promise<{url: string}> {
        const response = await axiosInstance.post<{url: string}>(`/properties/${propertyId}/payment-session`);
        return response.data;
    }

    public static async getPropertyCalls(propertyId: string): Promise<LiveSessionMainInfo[]> {
        const response = await axiosInstance.get<LiveSessionMainInfo[]>(`/properties/${propertyId}/transcripts`);
        return response.data;
    }

    public static async getWebCalls(propertyId: string): Promise<LiveSessionMainInfo[]> {
        const response = await axiosInstance.get<LiveSessionMainInfo[]>(`/properties/${propertyId}/web-transcripts`);
        return response.data;
    }

     public static async patchProperty(propertyId: string, updates: Partial<Property>): Promise<Property> {
        const response = await axiosInstance.patch<Property>(`/properties/${propertyId}`, updates);
        return response.data;
    }

    public static async getWebAnalytics(propertyId: string): Promise<LiveSessionAnalytics> {
        const response = await axiosInstance.get<LiveSessionAnalytics>(`/properties/${propertyId}/analytics/web`);
        return response.data;
    }

    public static async getVoipAnalytics(propertyId: string): Promise<LiveSessionAnalytics> {
        const response = await axiosInstance.get<LiveSessionAnalytics>(`/properties/${propertyId}/analytics/voip`);
        return response.data;
    }

    public static async getPropertyCreditsWarning(propertyId: string): Promise<boolean> {
        const response = await axiosInstance.get<boolean>(`/properties/${propertyId}/credits-warning`);
        return response.data;
    }

    public static assignPhoneNumber(propertyId: string, phoneNumber: string, code: string) {
        return axiosInstance.post<LiveSessionAnalytics>(`/properties/assign-phone`, {propertyId, phoneNumber, code});
    }

}
