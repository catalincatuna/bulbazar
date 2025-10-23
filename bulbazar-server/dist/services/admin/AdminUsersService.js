"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminUsersService = void 0;
const User_1 = require("../../models/User");
class AdminUsersService {
    static async countUsers(options) {
        const searchFilter = {};
        const { filter } = options;
        if (filter?.search) {
            searchFilter['$or'] = [
                { name: { $regex: filter.search, $options: 'i' } },
                { email: { $regex: filter.search, $options: 'i' } }
            ];
        }
        if (filter?.isActive !== undefined) {
            searchFilter.isActive = filter.isActive;
        }
        console.log(searchFilter);
        return User_1.User.countDocuments(searchFilter);
    }
    static async listUsers(options) {
        const { start, end, sort, filter } = options;
        const matchStage = {};
        if (filter?.search) {
            matchStage['$or'] = [
                { name: { $regex: filter.search, $options: 'i' } },
                { email: { $regex: filter.search, $options: 'i' } }
            ];
        }
        if (filter?.isActive !== undefined) {
            matchStage.isActive = filter.isActive;
        }
        const response = await User_1.User.aggregate([
            { "$addFields": { "id": { "$toString": "$_id" } } }, // string can't match ObjectId types
            ...(Object.keys(matchStage).length > 0 ? [{ $match: matchStage }] : []),
            {
                $lookup: {
                    from: 'properties',
                    localField: 'id',
                    foreignField: 'userId',
                    as: 'properties'
                }
            },
            {
                $addFields: {
                    propertiesCount: { $size: '$properties' },
                    creditsConsumed: {
                        $reduce: {
                            input: '$properties',
                            initialValue: 0,
                            in: { $add: ['$$value', { $ifNull: ['$$this.creditsConsumed', 0] }] }
                        }
                    }
                }
            },
            {
                $project: {
                    id: 1,
                    email: 1,
                    name: 1,
                    propertiesCount: 1,
                    trialSecondsLeft: 1,
                    webSessionSeconds: 1,
                    creditsConsumed: 1,
                    isActive: 1,
                    createdAt: 1
                    // properties field will be excluded automatically
                }
            },
            { $sort: { [sort[0]]: sort[1] === 'ASC' ? 1 : -1 } },
            { $skip: start },
            { $limit: end },
        ]);
        return response;
    }
    static async getUserById(userId) {
        return User_1.User.findById(userId).select('-password');
    }
    static async updateUser(userId, updateData) {
        return User_1.User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true }).select('-password');
    }
    static async deleteUser(userId) {
        return User_1.User.findByIdAndDelete(userId);
    }
}
exports.AdminUsersService = AdminUsersService;
