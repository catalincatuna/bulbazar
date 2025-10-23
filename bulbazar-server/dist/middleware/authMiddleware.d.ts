import { Request, Response, NextFunction } from 'express';
declare global {
    namespace Express {
        interface Request {
            principal?: any;
            file?: any;
        }
    }
}
export declare const authenticateToken: (req: Request, res: Response, next: NextFunction) => Promise<void>;
