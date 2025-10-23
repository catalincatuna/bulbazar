import { Request, Response } from 'express';
export declare class PropertyController {
    static getUserProperties(req: Request, res: Response): Promise<void>;
    static getPropertyById(req: Request, res: Response): Promise<void>;
    static createProperty(req: Request, res: Response): Promise<void>;
    static getPropertyPhoneNumber(req: Request, res: Response): Promise<void>;
    static deleteProperty(req: Request, res: Response): Promise<void>;
    static uploadThumbnail(req: Request, res: Response): Promise<void>;
    static getPropertyCreditsWarningStatus(req: Request, res: Response): Promise<void>;
    static activatePropertyWithInvitationCode(req: Request, res: Response): Promise<void>;
    static patchProperty(req: Request, res: Response): Promise<void>;
    static assignPhoneNumber(req: Request, res: Response): Promise<void>;
}
