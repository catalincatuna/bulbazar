import { SearchOptions } from "../controllers/admin/model/SearchOptions";
import { InvitationListFilters } from "../controllers/admin/AdminInvitationsController";
import { IInvitationCode } from "../models/InvitationCode";
export declare class InvitationCodesService {
    static count(options: SearchOptions<InvitationListFilters>): Promise<number>;
    static list(options: SearchOptions<InvitationListFilters>): Promise<IInvitationCode[]>;
}
