import mongoose, { Document } from "mongoose";
export interface IResetPasswordToken extends Document {
    userId: string;
    token: string;
    expiresAt: Date;
}
export declare const ResetPasswordToken: mongoose.Model<IResetPasswordToken, {}, {}, {}, mongoose.Document<unknown, {}, IResetPasswordToken, {}, {}> & IResetPasswordToken & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
