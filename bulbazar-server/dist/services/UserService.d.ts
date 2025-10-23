import { IUser } from "../models/User";
import { NotificationSettings } from '../core/NotificationTypes';
export declare class UserService {
    static getCurrentUser(userId: string): Promise<IUser>;
    static updateTrialTime(userId: string, trialSecondsLeft: number): Promise<boolean>;
    static deleteUser(email: string, password: string): Promise<void>;
    static updateUser(id: string, email: string, name: string, isAdmin: boolean, trialSecondsLeft: number, emailConfirmed: boolean): Promise<void>;
    static updateUserNotificationPreferences(email: string, notificationPreferences: NotificationSettings): Promise<void>;
}
