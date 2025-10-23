import { IUser } from '../models/User';
export declare class AuthService {
    private static readonly JWT_SECRET;
    private static readonly TOKEN_EXPIRY;
    static register(userData: {
        email: string;
        password: string;
        name: string;
    }): Promise<{
        user: IUser;
        confirmToken: string;
    }>;
    static loginWithExternalProvider(provider: string, token: string): Promise<{
        user: IUser;
        token: string;
    }>;
    static confirmEmail(token: string): Promise<void>;
    static login(email: string, password: string): Promise<{
        user: IUser;
        token: string;
    }>;
    static authenticate(user: IUser): {
        user: IUser;
        token: string;
    };
    static forgotPassword(email: string): Promise<{
        resetToken: string;
    }>;
    static resetPassword(token: string, newPassword: string): Promise<void>;
    static updatePassword(email: string, currentPassword: string, newPassword: string): Promise<void>;
    static logout(token: string): Promise<void>;
}
