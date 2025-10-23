import { BusinessError } from "../errors/BusinessError";
import { User, IUser } from "../models/User";
import { AdminNotificationEvent, NotificationService } from "./NotificationService";
import { NotificationSettings } from '../core/NotificationTypes';

export class UserService {
    public static async getCurrentUser(userId: string): Promise<IUser> {
        const user = await User.findById(userId);
        if (!user) {
            throw new BusinessError('User not found', 'USER_NOT_FOUND');
        }
        return user;    
    }

    public static async updateTrialTime(userId: string, trialSecondsLeft: number) {
        try {
            await User.findByIdAndUpdate(userId, { trialSecondsLeft }, { new: true });
            return true;
        } catch (error) {
            // NotificationService.notifyAdmins(AdminNotificationEvent.USER_UPDATE_ERROR, {
            //     userId: userId,
            //     trialSecondsLeft: trialSecondsLeft
            // });
            throw new BusinessError('USER_NOT_FOUND');
        }
    }

    public static async deleteUser(email: string, password: string): Promise<void> {
        const user = await User.findOne({ email });
        if (!user) {
            throw new BusinessError('User not found', 'USER_NOT_FOUND');
        }
        const isMatch = await user!.comparePassword(password);
        if (!isMatch) {
            throw new BusinessError('Invalid credentials', 'INVALID_CREDENTIALS');
        }
        await user.deleteOne();
    }

    public static async updateUser(id: string, email: string, name: string, isAdmin: boolean, trialSecondsLeft: number, emailConfirmed: boolean): Promise<void> {
        console.log('email', email);
        const user = await User.findById(id);
        if (!user) {
            throw new BusinessError("User not found", "USER_NOT_FOUND");
        }

        user.name = name;
        user.email = email;
        user.emailConfirmed = emailConfirmed;
        user.trialSecondsLeft = trialSecondsLeft;

        await user.save();
    }

    public static async updateUserNotificationPreferences(email: string, notificationPreferences: NotificationSettings): Promise<void> {
        const user = await User.findOne({ email: email });
        if (!user) {
            throw new BusinessError("User not found", "USER_NOT_FOUND");
        }
        user.notifications = notificationPreferences;
        await user.save();
    }
}
