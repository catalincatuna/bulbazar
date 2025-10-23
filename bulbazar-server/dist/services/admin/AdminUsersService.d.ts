import { IUser } from '../../models/User';
import { SearchOptions } from "../../controllers/admin/model/SearchOptions";
import { UserListFilters } from "../../controllers/admin/AdminUsersController";
export interface UserListResponse {
    id: string;
    email: string;
    name: string;
    propertiesCount: number;
    trialSecondsLeft: number;
    creditsConsumed: number;
    webSessionSeconds: number;
    isActive: boolean;
    createdAt: string;
}
export interface UserListResult {
    users: UserListResponse[];
    pagination: {
        page: number;
        perPage: number;
        total: number;
        pages: number;
    };
}
export declare class AdminUsersService {
    static countUsers(options: SearchOptions<UserListFilters>): Promise<number>;
    static listUsers(options: SearchOptions<UserListFilters>): Promise<UserListResult>;
    static getUserById(userId: string): Promise<IUser | null>;
    static updateUser(userId: string, updateData: Partial<IUser>): Promise<IUser | null>;
    static deleteUser(userId: string): Promise<IUser | null>;
}
