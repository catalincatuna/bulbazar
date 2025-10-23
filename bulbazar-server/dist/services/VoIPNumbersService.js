"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VoIPNumbersService = void 0;
const VoIPNumber_1 = require("../models/voip/VoIPNumber");
class VoIPNumbersService {
    static async count(options) {
        const searchFilter = {};
        const searchValue = options.filter?.search;
        if (searchValue) {
            searchFilter['$or'] = [
                { name: { $regex: searchValue, $options: 'i' } },
                { email: { $regex: searchValue, $options: 'i' } }
            ];
        }
        return VoIPNumber_1.VoIPNumber.countDocuments(searchFilter);
    }
    static async list(options) {
        const { start, end, sort, filter } = options;
        const matchStage = {};
        if (filter?.search) {
            matchStage['$or'] = [
                { name: { $regex: filter.search, $options: 'i' } },
                { email: { $regex: filter.search, $options: 'i' } }
            ];
        }
        const response = await VoIPNumber_1.VoIPNumber.aggregate([
            { "$addFields": { "id": { "$toString": "$_id" } } }, // string can't match ObjectId types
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
            { $sort: { [sort[0]]: sort[1] === 'ASC' ? 1 : -1 } },
            { $skip: start },
            { $limit: end },
        ]);
        return response;
    }
    static async getAll(filters = {}) {
        const query = {};
        if (filters.phone) {
            query.phone = { $regex: filters.phone, $options: 'i' };
        }
        if (filters.country) {
            query.country = filters.country;
        }
        if (filters.provider) {
            query.provider = filters.provider;
        }
        return VoIPNumber_1.VoIPNumber.find(query).sort({ createdAt: -1 });
    }
    static async create(data) {
        const voip = new VoIPNumber_1.VoIPNumber({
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
    static async delete(phone) {
        await VoIPNumber_1.VoIPNumber.deleteOne({ phone, status: 'free' });
    }
    static async deallocate(phone) {
        return VoIPNumber_1.VoIPNumber.findOneAndUpdate({ phone, status: 'allocated' }, {
            status: 'free',
            allocatedToPropertyId: null,
            $push: {
                eventLog: {
                    type: 'deallocated',
                    timestamp: Date.now(),
                },
            },
        }, { new: true });
    }
}
exports.VoIPNumbersService = VoIPNumbersService;
