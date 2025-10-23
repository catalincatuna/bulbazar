"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvitationCodesService = void 0;
const InvitationCode_1 = require("../models/InvitationCode");
class InvitationCodesService {
    static async count(options) {
        const searchFilter = {};
        const searchValue = options.filter?.search;
        if (searchValue) {
            searchFilter['$or'] = [
                { name: { $regex: searchValue, $options: 'i' } },
                { email: { $regex: searchValue, $options: 'i' } }
            ];
        }
        return InvitationCode_1.InvitationCode.countDocuments(searchFilter);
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
        const response = await InvitationCode_1.InvitationCode.aggregate([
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
            //         propertyCount: {$size: '$properties'}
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
}
exports.InvitationCodesService = InvitationCodesService;
