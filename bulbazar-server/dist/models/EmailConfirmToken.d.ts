import mongoose, { Document } from 'mongoose';
export interface IEmailConfirmToken extends Document {
    userId: string;
    token: string;
    expiresAt: Date;
}
export declare const EmailConfirmToken: mongoose.Model<IEmailConfirmToken, {}, {}, {}, mongoose.Document<unknown, {}, IEmailConfirmToken, {}, {}> & IEmailConfirmToken & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
