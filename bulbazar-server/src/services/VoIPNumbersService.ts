import {IVoIPNumber, VoIPNumber} from "../models/voip/VoIPNumber";
import {SearchOptions} from "../controllers/admin/model/SearchOptions";
import {UserListFilters} from "../controllers/admin/AdminUsersController";
import {User} from "../models/User";
import {UserListResult} from "./admin/AdminUsersService";
import {PhoneNumbersListFilters} from "../controllers/admin/AdminPhoneNumbersController";

export class VoIPNumbersService {

    static async count(options: SearchOptions<PhoneNumbersListFilters>): Promise<number> {
        const searchFilter: any = {};
        const searchValue = options.filter?.search;
        if (searchValue) {
            searchFilter['$or'] = [
                { name: { $regex: searchValue, $options: 'i' } },
                { email: { $regex: searchValue, $options: 'i' } }
            ];
        }
        return VoIPNumber.countDocuments(searchFilter);
    }

    static async list(options: SearchOptions<PhoneNumbersListFilters>): Promise<IVoIPNumber[]> {
        const { start, end, sort, filter } = options;

        const matchStage: any = {};

        if (filter?.search) {
            matchStage['$or'] = [
                { name: { $regex: filter.search, $options: 'i' } },
                { email: { $regex: filter.search, $options: 'i' } }
            ];
        }

        const response = await VoIPNumber.aggregate([
            { "$addFields": { "id": { "$toString": "$_id" }}}, // string can't match ObjectId types
            ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
            // {
            //     $lookup: {
            //         from: 'properties',
            //         localField: 'id',
            //         foreignField: 'userId',
            //         as: 'properties'
            //     }
            // },
            // {
            //     $addFields: {
            //         propertyCount: { $size: '$properties' }
            //     }
            // },
            // {
            //     $project: {
            //         properties: 0 // exclude full array if not needed
            //     }
            // },
            { $sort: { [sort[0]]: sort[1] === 'ASC' ? 1: -1 } },
            { $skip: start },
            { $limit: end },
        ]);
        return response;
    }

    static async getAll(filters: Partial<Pick<IVoIPNumber, 'phone' | 'country' | 'provider'>> = {}): Promise<IVoIPNumber[]> {
        const query: any = {};

        if (filters.phone) {
            query.phone = { $regex: filters.phone, $options: 'i' };
        }
        if (filters.country) {
            query.country = filters.country;
        }
        if (filters.provider) {
            query.provider = filters.provider;
        }

        return VoIPNumber.find(query).sort({ createdAt: -1 });
    }

    static async create(data: Partial<IVoIPNumber>): Promise<IVoIPNumber> {
        const voip = new VoIPNumber({
            ...data,
            status: 'free',
            eventLog: [
                {
                    type: 'created',
                    timestamp: Date.now(),
                },
            ],
        });
        return voip.save();
    }

    static async delete(phone: string): Promise<void> {
        await VoIPNumber.deleteOne({ phone, status: 'free' });
    }

    static async deallocate(phone: string): Promise<IVoIPNumber | null> {
        return VoIPNumber.findOneAndUpdate(
            { phone, status: 'allocated' },
            {
                status: 'free',
                allocatedToPropertyId: null,
                $push: {
                    eventLog: {
                        type: 'deallocated',
                        timestamp: Date.now(),
                    },
                },
            },
            { new: true }
        );
    }
}
