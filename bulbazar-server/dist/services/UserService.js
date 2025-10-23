"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const BusinessError_1 = require("../errors/BusinessError");
const User_1 = require("../models/User");
class UserService {
    static async getCurrentUser(userId) {
        const user = await User_1.User.findById(userId);
        if (!user) {
            throw new BusinessError_1.BusinessError('User not found', 'USER_NOT_FOUND');
        }
        return user;
    }
    static async updateTrialTime(userId, trialSecondsLeft) {
        try {
            await User_1.User.findByIdAndUpdate(userId, { trialSecondsLeft }, { new: true });
            return true;
        }
        catch (error) {
            // NotificationService.notifyAdmins(AdminNotificationEvent.USER_UPDATE_ERROR, {
            //     userId: userId,
            //     trialSecondsLeft: trialSecondsLeft
            // });
            throw new BusinessError_1.BusinessError('USER_NOT_FOUND');
        }
    }
    static async deleteUser(email, password) {
        const user = await User_1.User.findOne({ email });
        if (!user) {
            throw new BusinessError_1.BusinessError('User not found', 'USER_NOT_FOUND');
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            throw new BusinessError_1.BusinessError('Invalid credentials', 'INVALID_CREDENTIALS');
        }
        await user.deleteOne();
    }
    static async updateUser(id, email, name, isAdmin, trialSecondsLeft, emailConfirmed) {
        console.log('email', email);
        const user = await User_1.User.findById(id);
        if (!user) {
            throw new BusinessError_1.BusinessError("User not found", "USER_NOT_FOUND");
        }
        user.name = name;
        user.email = email;
        user.emailConfirmed = emailConfirmed;
        user.trialSecondsLeft = trialSecondsLeft;
        await user.save();
    }
    static async updateUserNotificationPreferences(email, notificationPreferences) {
        const user = await User_1.User.findOne({ email: email });
        if (!user) {
            throw new BusinessError_1.BusinessError("User not found", "USER_NOT_FOUND");
        }
        user.notifications = notificationPreferences;
        await user.save();
    }
}
exports.UserService = UserService;
