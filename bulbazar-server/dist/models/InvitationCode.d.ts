import mongoose, { Document } from 'mongoose';
export interface IInvitationCode extends Document {
    code: string;
    duration: number;
    used: boolean;
    userId?: string;
    propertyId?: string;
}
export declare const InvitationCode: mongoose.Model<IInvitationCode, {}, {}, {}, mongoose.Document<unknown, {}, IInvitationCode, {}, {}> & IInvitationCode & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
