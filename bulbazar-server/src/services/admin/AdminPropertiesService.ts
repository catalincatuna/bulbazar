import { Property, IProperty } from '../../models/Property';
import { User, IUser } from '../../models/User';
import { LiveSession, ILiveSession } from '../../models/entities/LiveSession';
import { WebRTCSession, IWebRTCSession } from '../../models/WebRTCSession';
import { SearchOptions } from '../../controllers/admin/model/SearchOptions';

export interface PropertyListResponse {
    id: string;
    name: string;
    imageUrl: string;
    address: string;
    userId: string;
    userName: string;
    userEmail: string;
    subscriptionStatus: string;
    phoneAllocationStatus: string;
    hostPhoneNumber: string;
    totalCredits: number;
    currentCycleCredits: number;
    lastActivity?: string;
    sessionsCount: number;
    totalSessionTime: number;
    createdAt: string;
}

export interface PropertyListFilters {
    search?: string;
    userEmail?: string;
    subscriptionStatus?: string;
}

export interface PropertyListOptions {
    page: number;
    perPage: number;
    sort: string;
    filter?: PropertyListFilters;
}

export interface PropertyListResult {
    properties: PropertyListResponse[];
    pagination: {
        page: number;
        perPage: number;
        total: number;
        pages: number;
    };
}

export class AdminPropertiesService {

    static async countProperties(options: SearchOptions<PropertyListFilters>): Promise<number> {
        const { filter } = options;
        const matchStage: any = {};
        
        if (filter?.search) {
            matchStage['$or'] = [
                { name: { $regex: filter.search, $options: 'i' } },
                { address: { $regex: filter.search, $options: 'i' } }
            ];
        }
        
        if (filter?.subscriptionStatus) {
            matchStage.subscriptionStatus = filter.subscriptionStatus;
        }
        
        return Property.countDocuments(matchStage);
    }

    static async listProperties(options: SearchOptions<PropertyListFilters>): Promise<PropertyListResult> {
        const { start, end, sort, filter } = options;

        const matchStage: any = {};

        if (filter?.search) {
            matchStage['$or'] = [
                { name: { $regex: filter.search, $options: 'i' } },
                { address: { $regex: filter.search, $options: 'i' } }
            ];
        }
        
        if (filter?.subscriptionStatus) {
            matchStage.subscriptionStatus = filter.subscriptionStatus;
        }

        const response = await Property.aggregate([
            { "$addFields": { "id": { "$toString": "$_id" }}}, // string can't match ObjectId types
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
            { $sort: { [sort[0]]: sort[1] === 'ASC' ? 1: -1 } },
            { $skip: start },
            { $limit: end },
        ]);
        return response as unknown as PropertyListResult;
    }

    static async getPropertyById(propertyId: string): Promise<IProperty | null> {
        return Property.findById(propertyId);
    }

    static async updateProperty(propertyId: string, updateData: Partial<IProperty>): Promise<IProperty | null> {
        return Property.findByIdAndUpdate(
            propertyId,
            updateData,
            { new: true, runValidators: true }
        );
    }

    static async deleteProperty(propertyId: string): Promise<IProperty | null> {
        return Property.findByIdAndDelete(propertyId);
    }
} 