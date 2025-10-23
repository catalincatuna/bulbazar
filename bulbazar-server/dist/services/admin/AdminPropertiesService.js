"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminPropertiesService = void 0;
const Property_1 = require("../../models/Property");
class AdminPropertiesService {
    static async countProperties(options) {
        const { filter } = options;
        const matchStage = {};
        if (filter?.search) {
            matchStage['$or'] = [
                { name: { $regex: filter.search, $options: 'i' } },
                { address: { $regex: filter.search, $options: 'i' } }
            ];
        }
        if (filter?.subscriptionStatus) {
            matchStage.subscriptionStatus = filter.subscriptionStatus;
        }
        return Property_1.Property.countDocuments(matchStage);
    }
    static async listProperties(options) {
        const { start, end, sort, filter } = options;
        const matchStage = {};
        if (filter?.search) {
            matchStage['$or'] = [
                { name: { $regex: filter.search, $options: 'i' } },
                { address: { $regex: filter.search, $options: 'i' } }
            ];
        }
        if (filter?.subscriptionStatus) {
            matchStage.subscriptionStatus = filter.subscriptionStatus;
        }
        const response = await Property_1.Property.aggregate([
            { "$addFields": { "id": { "$toString": "$_id" } } }, // string can't match ObjectId types
            ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
            {
                $lookup: {
                    from: 'users',
                    let: { userId: '$userId' },
                    pipeline: [
                        {
                            $addFields: {
                                stringId: { $toString: '$_id' }
                            }
                        },
                        {
                            $match: {
                                $expr: { $eq: ['$stringId', '$$userId'] }
                            }
                        }
                    ],
                    as: 'user'
                }
            },
            {
                $unwind: {
                    path: '$user',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $addFields: {
                    userName: '$user.name',
                    userEmail: '$user.email'
                }
            },
            {
                $lookup: {
                    from: 'live_session',
                    localField: 'id',
                    foreignField: 'propertyId',
                    as: 'liveSessions'
                }
            },
            {
                $lookup: {
                    from: 'webrtcsessions',
                    localField: 'id',
                    foreignField: 'propertyId',
                    as: 'webRTCSessions'
                }
            },
            {
                $addFields: {
                    sessionsCount: { $size: '$liveSessions' },
                    totalSessionTime: {
                        $reduce: {
                            input: '$liveSessions',
                            initialValue: 0,
                            in: { $add: ['$$value', { $ifNull: ['$$this.duration', 0] }] }
                        }
                    }
                }
            },
            {
                $project: {
                    id: 1,
                    imageUrl: '$thumbnail.url',
                    hostPhoneNumber: 1,
                    createdAt: 1,
                    address: 1,
                    name: 1,
                    subscriptionStatus: 1,
                    phoneAllocationStatus: 1,
                    totalCredits: 1,
                    currentCycleCredits: 1,
                    userId: 1,
                    userName: 1,
                    userEmail: 1,
                    sessionsCount: 1,
                    totalSessionTime: 1,
                }
            },
            { $sort: { [sort[0]]: sort[1] === 'ASC' ? 1 : -1 } },
            { $skip: start },
            { $limit: end },
        ]);
        return response;
    }
    static async getPropertyById(propertyId) {
        return Property_1.Property.findById(propertyId);
    }
    static async updateProperty(propertyId, updateData) {
        return Property_1.Property.findByIdAndUpdate(propertyId, updateData, { new: true, runValidators: true });
    }
    static async deleteProperty(propertyId) {
        return Property_1.Property.findByIdAndDelete(propertyId);
    }
}
exports.AdminPropertiesService = AdminPropertiesService;
