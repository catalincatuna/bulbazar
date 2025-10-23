"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const UserService_1 = require("../services/UserService");
const BusinessError_1 = require("../errors/BusinessError");
class UserController {
    static async getProfile(req, res) {
        try {
            const user = await UserService_1.UserService.getCurrentUser(req.principal._id);
            res.json({
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    isAdmin: user.isAdmin,
                    trialSecondsLeft: user.trialSecondsLeft
                }
            });
        }
        catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
    static async updateTrialTime(req, res) {
        try {
            const user = req.principal;
            const { trialSecondsLeft } = req.body;
            console.log('trialSecondsLeft', trialSecondsLeft);
            await UserService_1.UserService.updateTrialTime(user._id, trialSecondsLeft);
            res.json({ message: 'Trial time updated successfully' });
        }
        catch (error) {
            res.status(400).json({ message: error.message });
        }
    }
    static async updateProfile(req, res) {
        try {
            const { updatedUser } = req.body;
            await UserService_1.UserService.updateUser(updatedUser.id, updatedUser.email, updatedUser.name, updatedUser.isAdmin, updatedUser.trialSecondsLeft, updatedUser.emailConfirmed);
            res.json({ message: 'User updated successfully' });
        }
        catch (error) {
            if (error instanceof BusinessError_1.BusinessError) {
                res.status(400).json({
                    message: error.message,
                    code: error.code
                });
            }
            else {
                res.status(500).json({
                    message: error instanceof Error ? error.message : 'An error occurred',
                    code: 'INTERNAL_SERVER_ERROR'
                });
            }
        }
    }
    static async updateNotificationPreferences(req, res) {
        try {
            const { email, notificationPreferences } = req.body;
            await UserService_1.UserService.updateUserNotificationPreferences(email, notificationPreferences);
            res.json({ message: 'Notification preferences updated successfully' });
        }
        catch (error) {
            if (error instanceof BusinessError_1.BusinessError) {
                res.status(400).json({
                    message: error.message,
                    code: error.code
                });
            }
            else {
                res.status(500).json({
                    message: error instanceof Error ? error.message : 'An error occurred',
                    code: 'INTERNAL_SERVER_ERROR'
                });
            }
        }
    }
    static async deleteAccount(req, res) {
        try {
            const { email, password } = req.body;
            await UserService_1.UserService.deleteUser(email, password);
            res.json({ message: 'User deleted successfully' });
        }
        catch (error) {
            if (error instanceof BusinessError_1.BusinessError) {
                res.status(503).json({
                    message: error.message,
                    code: error.code
                });
            }
            else {
                res.status(500).json({
                    message: error instanceof Error ? error.message : 'An error occurred',
                    code: 'INTERNAL_SERVER_ERROR'
                });
            }
        }
    }
}
exports.UserController = UserController;
