"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const User_1 = require("../models/User");
const EmailConfirmToken_1 = require("../models/EmailConfirmToken");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const BusinessError_1 = require("../errors/BusinessError");
const CriticalError_1 = require("../errors/CriticalError");
const MailService_1 = require("./MailService");
const ConfigFile_1 = require("../config/ConfigFile");
const ResetPasswordToken_1 = require("../models/ResetPasswordToken");
const google_auth_library_1 = require("google-auth-library");
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const JWT_SECRET = process.env.JWT_SECRET;
const googleClient = new google_auth_library_1.OAuth2Client(GOOGLE_CLIENT_ID);
class AuthService {
    static async register(userData) {
        const existingUser = await User_1.User.findOne({ email: userData.email });
        if (existingUser) {
            throw new BusinessError_1.BusinessError('Email already registered', 'EMAIL_ALREADY_REGISTERED');
        }
        const user = new User_1.User({
            email: userData.email,
            password: userData.password,
            name: userData.name,
            emailConfirmed: true, // TODO
            trialSecondsLeft: ConfigFile_1.ConfigFile.USER_TRIAL_SECONDS // TODO
        });
        await user.save();
        // Generate email confirmation token
        const token = crypto_1.default.randomBytes(32).toString('hex');
        const confirmToken = new EmailConfirmToken_1.EmailConfirmToken({
            userId: user._id,
            token: token,
            expiresAt: Date.now() + 24 * 60 * 60 * 1000
        });
        await confirmToken.save();
        MailService_1.MailService.sendConfirmEmail(userData.email, userData.name, confirmToken.token);
        // Send confirmation email
        return { user, confirmToken: token };
    }
    static async loginWithExternalProvider(provider, token) {
        const externalProviderHandler = providerHandlers[provider];
        if (!externalProviderHandler)
            throw new BusinessError_1.BusinessError('Unsupported provider', 'UNSUPPORTED_PROVIDER');
        const externalProfile = await externalProviderHandler(token);
        // Try to find by external ID
        const externalIdField = `${provider}Profile.id`;
        let user = await User_1.User.findOne({ [externalIdField]: externalProfile.id });
        if (!user) {
            // Fallback: try finding by email
            user = await User_1.User.findOne({ email: externalProfile.email });
            if (user) {
                // Link provider to existing user
                user[`${provider}Profile`] = externalProfile;
                user.emailConfirmed = true;
            }
            else {
                // Create new user
                user = new User_1.User({
                    email: externalProfile.email,
                    password: crypto_1.default.randomBytes(20).toString('hex'),
                    name: externalProfile.name,
                    emailConfirmed: true,
                    trialSecondsLeft: ConfigFile_1.ConfigFile.USER_TRIAL_SECONDS,
                    [`${provider}Profile`]: externalProfile
                });
            }
            await user.save();
            // TODO: maybe send welcome email
        }
        return this.authenticate(user);
    }
    static async confirmEmail(token) {
        const confirmToken = await EmailConfirmToken_1.EmailConfirmToken.findOne({ token });
        if (!confirmToken) {
            throw new BusinessError_1.BusinessError('Invalid or expired confirmation token', 'INVALID_TOKEN');
        }
        const user = await User_1.User.findById(confirmToken.userId);
        if (!user) {
            throw new CriticalError_1.CriticalError('User not found', 'USER_NOT_FOUND');
        }
        user.emailConfirmed = true;
        await user.save();
        // Delete the used token
        await EmailConfirmToken_1.EmailConfirmToken.deleteOne({ _id: confirmToken._id });
    }
    static async login(email, password) {
        const user = await User_1.User.findOne({ email });
        if (!user) {
            throw new BusinessError_1.BusinessError('Invalid credentials', 'EMAIL_NOT_EXISTING');
        }
        // if (!user!.emailConfirmed) { // TODO
        //     throw new BusinessError('Please confirm your email first', 'EMAIL_NOT_CONFIRMED');
        // }
        // const isMatch = await user!.comparePassword(password); // TODO
        // if (!isMatch) {
        //     throw new BusinessError('Invalid credentials', 'INVALID_CREDENTIALS');
        // }
        return this.authenticate(user);
    }
    static authenticate(user) {
        const token = jsonwebtoken_1.default.sign({ userId: user._id }, this.JWT_SECRET, { expiresIn: this.TOKEN_EXPIRY });
        return { user, token };
    }
    static async forgotPassword(email) {
        const user = await User_1.User.findOne({ email });
        if (!user) {
            throw new BusinessError_1.BusinessError("User not found", "USER_NOT_FOUND");
        }
        // Generate reset token
        const resetToken = crypto_1.default.randomBytes(32).toString("hex");
        const resetPasswordToken = new ResetPasswordToken_1.ResetPasswordToken({
            userId: user._id,
            token: resetToken,
            expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        });
        await resetPasswordToken.save();
        await MailService_1.MailService.sendResetPasswordEmail(user.email, user.name, resetPasswordToken.token);
        // Send confirmation email
        return { resetToken };
    }
    static async resetPassword(token, newPassword) {
        const resetPasswordTokenObj = await ResetPasswordToken_1.ResetPasswordToken.findOne({ token });
        if (!resetPasswordTokenObj) {
            throw new BusinessError_1.BusinessError("Invalid or expired reset token", "INVALID_TOKEN");
        }
        const user = await User_1.User.findById(resetPasswordTokenObj.userId);
        if (!user) {
            throw new BusinessError_1.BusinessError("Invalid or expired reset token", "INVALID_TOKEN");
        }
        if (!newPassword || newPassword.trim().length === 0) {
            throw new BusinessError_1.BusinessError('New password is required', 'PASSWORD_REQUIRED');
        }
        user.password = newPassword;
        try {
            await user.save();
            await ResetPasswordToken_1.ResetPasswordToken.deleteOne({ _id: resetPasswordTokenObj._id });
        }
        catch (error) {
            throw error;
        }
    }
    static async updatePassword(email, currentPassword, newPassword) {
        const user = await User_1.User.findOne({ email });
        if (!user) {
            throw new BusinessError_1.BusinessError("User not found", "USER_NOT_FOUND");
        }
        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            console.log('Invalid credentials');
            throw new BusinessError_1.BusinessError("Invalid credentials", "INVALID_CREDENTIALS");
        }
        if (!newPassword || newPassword.trim().length === 0) {
            throw new BusinessError_1.BusinessError('New password is required', 'PASSWORD_REQUIRED');
        }
        user.password = newPassword;
        try {
            await user.save();
        }
        catch (error) {
            throw error;
        }
    }
    static async logout(token) {
        try {
            jsonwebtoken_1.default.verify(token, this.JWT_SECRET);
        }
        catch (error) {
            throw new BusinessError_1.BusinessError('Invalid token', 'INVALID_TOKEN');
        }
    }
}
exports.AuthService = AuthService;
AuthService.JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
AuthService.TOKEN_EXPIRY = '24h';
const providerHandlers = {
    google: async (token) => {
        const ticket = await googleClient.verifyIdToken({
            idToken: token,
            audience: GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();
        if (!payload?.email)
            throw new BusinessError_1.BusinessError('Invalid Google token', 'INVALID_TOKEN');
        return {
            email: payload.email,
            name: payload.name || '',
            id: payload.sub,
            picture: payload.picture
        };
    },
    facebook: async (token) => {
        const response = await fetch(`https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${token}`);
        if (!response.ok)
            throw new BusinessError_1.BusinessError('Failed to fetch user from Facebook', 'FACEBOOK_API_ERROR');
        const data = await response.json();
        if (!data.email)
            throw new BusinessError_1.BusinessError('Email permission required from Facebook', 'NO_EMAIL');
        return {
            email: data.email,
            name: data.name,
            id: data.id,
            picture: data.picture?.data?.url
        };
    }
};
