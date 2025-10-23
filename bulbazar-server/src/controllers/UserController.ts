import { Request, Response } from 'express';
import { UserService } from '../services/UserService';
import { BusinessError } from '../errors/BusinessError';

export class UserController {
    public static async getProfile(req: Request, res: Response): Promise<void> {
        try {
            const user = await UserService.getCurrentUser(req.principal._id);
            res.json({
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    isAdmin: user.isAdmin,
                    trialSecondsLeft: user.trialSecondsLeft
                }
            });
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    public static async updateTrialTime(req: Request, res: Response): Promise<void> {
        try {
            const user = req.principal;
            const { trialSecondsLeft } = req.body;
            console.log('trialSecondsLeft', trialSecondsLeft);
            await UserService.updateTrialTime(user._id, trialSecondsLeft);
            res.json({ message: 'Trial time updated successfully' });
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }



    public static async updateProfile(req: Request, res: Response): Promise<void> {
        try {
            const { updatedUser } = req.body;
            await UserService.updateUser(updatedUser.id, updatedUser.email, updatedUser.name, updatedUser.isAdmin, updatedUser.trialSecondsLeft, updatedUser.emailConfirmed);
            res.json({ message: 'User updated successfully' });
        } catch (error) {
            if (error instanceof BusinessError) {
                res.status(400).json({
                    message: error.message,
                    code: error.code
                });
            } else {
                res.status(500).json({
                    message: error instanceof Error ? error.message : 'An error occurred',
                    code: 'INTERNAL_SERVER_ERROR'
                });
            }
        }
    }

    public static async updateNotificationPreferences(req: Request, res: Response): Promise<void> {
        try {
            const { email, notificationPreferences } = req.body;
            await UserService.updateUserNotificationPreferences(email, notificationPreferences);
            res.json({ message: 'Notification preferences updated successfully' });
        } catch (error) {
            if (error instanceof BusinessError) {
                res.status(400).json({
                    message: error.message,
                    code: error.code
                });
            } else {
                res.status(500).json({
                    message: error instanceof Error ? error.message : 'An error occurred',
                    code: 'INTERNAL_SERVER_ERROR'
                });
            }
        }
    }

    public static async deleteAccount(req: Request, res: Response): Promise<void> {
        try {
            const { email, password } = req.body;
            await UserService.deleteUser(email, password);
            res.json({ message: 'User deleted successfully' });
        } catch (error) {
            if (error instanceof BusinessError) {
                res.status(503).json({
                    message: error.message,
                    code: error.code
                });
            } else {
                res.status(500).json({
                    message: error instanceof Error ? error.message : 'An error occurred',
                    code: 'INTERNAL_SERVER_ERROR'
                });
            }
        }
    }
} 