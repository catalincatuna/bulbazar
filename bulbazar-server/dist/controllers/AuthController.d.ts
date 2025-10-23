import { Request, Response } from 'express';
export declare class AuthController {
    static register(req: Request, res: Response): Promise<void>;
    static confirmEmail(req: Request, res: Response): Promise<void>;
    static login(req: Request, res: Response): Promise<void>;
    static loginWithExternalProvider(req: Request, res: Response): Promise<void>;
    static logout(req: Request, res: Response): Promise<void>;
    static forgotPassword(req: Request, res: Response): Promise<void>;
    static resetPassword(req: Request, res: Response): Promise<void>;
    static updatePassword(req: Request, res: Response): Promise<void>;
}
