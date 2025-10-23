import { IUser } from "../models/User";
import { Request } from 'express';
export declare class SecurityUtils {
    static assertIsAdmin(principal: IUser): void;
    static assertAdminRequest(req: Request): void;
}
