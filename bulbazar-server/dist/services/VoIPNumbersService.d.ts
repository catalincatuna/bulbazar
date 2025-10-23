import { IVoIPNumber } from "../models/voip/VoIPNumber";
import { SearchOptions } from "../controllers/admin/model/SearchOptions";
import { PhoneNumbersListFilters } from "../controllers/admin/AdminPhoneNumbersController";
export declare class VoIPNumbersService {
    static count(options: SearchOptions<PhoneNumbersListFilters>): Promise<number>;
    static list(options: SearchOptions<PhoneNumbersListFilters>): Promise<IVoIPNumber[]>;
    static getAll(filters?: Partial<Pick<IVoIPNumber, 'phone' | 'country' | 'provider'>>): Promise<IVoIPNumber[]>;
    static create(data: Partial<IVoIPNumber>): Promise<IVoIPNumber>;
    static delete(phone: string): Promise<void>;
    static deallocate(phone: string): Promise<IVoIPNumber | null>;
}
