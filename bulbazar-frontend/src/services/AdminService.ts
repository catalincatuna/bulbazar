import { axiosInstance } from "@/lib/axios.config";

export interface AdminUser {
    id: string;
    email: string;
    name: string;
    lastInteraction?: string;
    trialSecondsLeft: number;
    creditsConsumed: number;
    propertiesCount: number;
    webrtcTimeSeconds: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface AdminProperty {
    id: string;
    name: string;
    address: string;
    userId: string;
    userName: string;
    userEmail: string;
    subscriptionStatus: string;
    phoneAllocationStatus: string;
    totalCredits: number;
    currentCycleCredits: number;
    lastActivity?: string;
    sessionsCount: number;
    totalSessionTime: number;
    createdAt: string;
    updatedAt: string;
}

export interface AdminTicket {
    id: string;
    title: string;
    description: string;
    status: 'open' | 'in_progress' | 'resolved' | 'closed' | 'urgent';
    priority: 'low' | 'medium' | 'high' | 'urgent';
    category: string;
    userId: string;
    userName: string;
    assignedTo?: string;
    createdAt: string;
    updatedAt: string;
    resolvedAt?: string;
  
}

export class AdminService {
    // Users
    public static async getUsers(params?: {
        page?: number;
        perPage?: number;
        sort?: string;
        filter?: any;
    }): Promise<{ data: AdminUser[]; total: number }> {
        const response = await axiosInstance.get("/admin/users", { params });
        return {
            data: response.data,
            total: parseInt(response.headers['x-total-count'] || response.data.length, 10),
        };
    }

    public static async getUser(id: string): Promise<AdminUser> {
        const response = await axiosInstance.get(`/admin/users/${id}`);
        return response.data;
    }

    public static async updateUser(id: string, data: Partial<AdminUser>): Promise<AdminUser> {
        const response = await axiosInstance.put(`/admin/users/${id}`, data);
        return response.data;
    }

    public static async deleteUser(id: string): Promise<void> {
        await axiosInstance.delete(`/admin/users/${id}`);
    }

    // Properties
    public static async getProperties(params?: {
        page?: number;
        perPage?: number;
        sort?: string;
        filter?: any;
    }): Promise<{ data: AdminProperty[]; total: number }> {
        const response = await axiosInstance.get("/admin/properties", { params });
        return {
            data: response.data,
            total: parseInt(response.headers['x-total-count'] || response.data.length, 10),
        };
    }

    public static async getProperty(id: string): Promise<AdminProperty> {
        const response = await axiosInstance.get(`/admin/properties/${id}`);
        return response.data;
    }

    public static async updateProperty(id: string, data: Partial<AdminProperty>): Promise<AdminProperty> {
        const response = await axiosInstance.put(`/admin/properties/${id}`, data);
        return response.data;
    }

    public static async deleteProperty(id: string): Promise<void> {
        await axiosInstance.delete(`/admin/properties/${id}`);
    }

    // Tickets
    public static async getTickets(params?: {
        page?: number;
        perPage?: number;
        sort?: string;
        filter?: any;
    }): Promise<{ data: AdminTicket[]; total: number }> {
        const response = await axiosInstance.get("/admin/tickets", { params });
        return {
            data: response.data,
            total: parseInt(response.headers['x-total-count'] || response.data.length, 10),
        };
    }
    

    public static async getTicket(id: string): Promise<AdminTicket> {
        const response = await axiosInstance.get(`/admin/tickets/${id}`);
        return response.data;
    }

    public static async updateTicket(id: string, data: Partial<AdminTicket>): Promise<AdminTicket> {
        const response = await axiosInstance.put(`/admin/tickets/${id}`, data);
        return response.data;
    }

    public static async deleteTicket(id: string): Promise<void> {
        await axiosInstance.delete(`/admin/tickets/${id}`);
    }

    // Dashboard statistics
    public static async getDashboardStats(): Promise<{
        totalUsers: number;
        totalProperties: number;
        totalTickets: number;
        activeSubscriptions: number;
        totalCreditsConsumed: number;
        totalWebRTCTime: number;
    }> {
        const response = await axiosInstance.get("/admin/dashboard/stats");
        return response.data;
    }
} 