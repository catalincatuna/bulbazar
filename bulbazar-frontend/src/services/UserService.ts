import { axiosInstance } from "@/lib/axios.config";
import { User } from "@/model/user";
import { NotificationSettings } from "@/model/notification-settings";

export class UserService {
    public static async getCurrentUser(): Promise<User> {
        const response = await axiosInstance.get<User>('/user/profile');
        return response.data;
    }

    public static async updateProfile(updatedUser: User): Promise<void> {
        await axiosInstance.post<void>(`/user/update-profile`, { updatedUser });
    }

    public static async updateNotifications(email: string, notifications: NotificationSettings): Promise<void> {
        await axiosInstance.post<void>(`/user/update-notifications`, { email, notifications });
    }

    public static async updateTrialTime(trialSecondsLeft: number): Promise<void> {
        await axiosInstance.post('/user/update-trial-time', { trialSecondsLeft });
    }

    public static async deleteAccount(email: string, currentPassword: string): Promise<void> {
        await axiosInstance.post<void>(`/user/delete`, { email, currentPassword });
    }
}
