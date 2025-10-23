import { Request, Response } from 'express';
export declare class UserController {
    static getProfile(req: Request, res: Response): Promise<void>;
    static updateTrialTime(req: Request, res: Response): Promise<void>;
    static updateProfile(req: Request, res: Response): Promise<void>;
    static updateNotificationPreferences(req: Request, res: Response): Promise<void>;
    static deleteAccount(req: Request, res: Response): Promise<void>;
}
