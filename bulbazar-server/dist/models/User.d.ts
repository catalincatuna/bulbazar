import mongoose, { Document } from 'mongoose';
import { NotificationSettings } from '../core/NotificationTypes';
import { ExternalUserProfile } from "./user/ExternalUserProfile";
export interface IUser extends Document {
    email: string;
    password: string;
    name: string;
    isAdmin: boolean;
    emailConfirmed: boolean;
    companyName?: string;
    resetPasswordToken?: string;
    resetPasswordExpires?: Date;
    trialSecondsLeft: number;
    notifications: NotificationSettings;
    stripeCustomerId?: string;
    defaultPaymentMethodId?: string;
    facebookProfile?: ExternalUserProfile;
    googleProfile?: ExternalUserProfile;
    comparePassword(candidatePassword: string): Promise<boolean>;
}
export declare const User: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
