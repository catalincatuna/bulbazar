"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const AuthService_1 = require("../services/AuthService");
const BusinessError_1 = require("../errors/BusinessError");
const NotificationService_1 = require("../services/NotificationService");
class AuthController {
    static async register(req, res) {
        try {
            const { email, password, name } = req.body;
            const { user, confirmToken } = await AuthService_1.AuthService.register({ email, password, name });
            NotificationService_1.NotificationService.notifyAdmins(NotificationService_1.AdminNotificationEvent.USER_REGISTERED, { email: email });
            res.status(200).json({});
        }
        catch (error) {
            console.log('error', error);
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
    static async confirmEmail(req, res) {
        try {
            const token = req.query.token;
            if (!token) {
                res.status(503).json({
                    message: 'Invalid or expired token',
                    code: 'INVALID_TOKEN'
                });
                return;
            }
            const loginResponse = await AuthService_1.AuthService.confirmEmail(token);
            res.json(loginResponse);
        }
        catch (error) {
            if (error instanceof BusinessError_1.BusinessError) {
                res.status(503).json({
                    message: error.message,
                    code: error.code,
                    valid: false
                });
            }
            else {
                throw error;
            }
        }
    }
    static async login(req, res) {
        try {
            const { email, password } = req.body;
            const { user, token } = await AuthService_1.AuthService.login(email, password);
            res.json({
                message: 'Login successful',
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    isAdmin: user.isAdmin,
                    trialSecondsLeft: user.trialSecondsLeft
                },
                token
            });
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
    static async loginWithExternalProvider(req, res) {
        try {
            const { provider, token } = req.body;
            if (!provider || !token) {
                res.status(400).json({
                    message: 'Missing provider or token',
                    code: 'MISSING_PARAMETERS'
                });
                return;
            }
            const loginResponse = await AuthService_1.AuthService.loginWithExternalProvider(req.body.provider, req.body.token);
            const user = loginResponse.user;
            res.json({
                message: 'Login successful',
                user: {
                    id: user._id,
                    email: user.email,
                    name: user.name,
                    isAdmin: user.isAdmin
                },
                token: loginResponse.token
            });
            res.status(200);
        }
        catch (error) {
            console.error(error);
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
    static async logout(req, res) {
        try {
            const token = req.headers.authorization?.split(' ')[1];
            if (!token) {
                throw new BusinessError_1.BusinessError('No token provided', 'INVALID_TOKEN');
            }
            await AuthService_1.AuthService.logout(token);
            res.json({ message: 'Logout successful' });
        }
        catch (error) {
            if (error instanceof BusinessError_1.BusinessError) {
                res.status(401).json({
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
    static async forgotPassword(req, res) {
        try {
            const { email } = req.body;
            const { resetToken } = await AuthService_1.AuthService.forgotPassword(email);
            // In a real application, you would send this token via email
            // For now, we'll just return it in the response
            // res.json({
            //     message: 'Password reset token generated',
            //     resetToken
            // });
            // email for reset sent
            res.status(200).json({});
        }
        catch (error) {
            if (error instanceof BusinessError_1.BusinessError) {
                const status = error.code === 'USER_NOT_FOUND' ? 404 : 400;
                res.status(status).json({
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
    static async resetPassword(req, res) {
        try {
            const { token, newPassword } = req.body;
            await AuthService_1.AuthService.resetPassword(token, newPassword);
            res.json({ message: 'Password reset successful' });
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
    static async updatePassword(req, res) {
        try {
            const { email, currentPassword, newPassword } = req.body;
            await AuthService_1.AuthService.updatePassword(email, currentPassword, newPassword);
            res.json({ message: 'Password updated successfully' });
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
}
exports.AuthController = AuthController;
