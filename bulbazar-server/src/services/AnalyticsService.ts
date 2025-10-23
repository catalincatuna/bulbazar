import { LiveSession } from "../models/entities/LiveSession";
import { LiveSessionAnalytics, LiveSessionMainInfo, PropertyAnalytics } from "../models/entities/LiveSessionAnalytics";
import { User } from "../models/User";
import { WebRTCSession } from "../models/WebRTCSession";
import { Property } from "../models/Property";
import { LiveSessionTranscribeMessage } from "../models/entities/LiveSessionTranscribeMessage";

export default class AnalyticsService {

    static async getUserVoipAnalytics(userId: string, end: Date, start?: Date): Promise<LiveSessionAnalytics> {
        // Get the earliest property creation date if no start date is provided
        let effectiveStartDate: Date;
        if (!start) {
            // More efficient: directly query properties instead of going through LiveSession
            const earliestProperty = await Property.findOne(
                { userId: userId },
                {},
                { sort: { createdAt: 1 } }
            );
            effectiveStartDate = earliestProperty ? (earliestProperty as any).createdAt : new Date();
        } else {
            effectiveStartDate = start;
        }

        // Get all user properties
        const userProperties = await Property.find({ userId: userId });
        const propertyIds = userProperties.map(p => (p._id as any).toString());

        // Create multiple async queries to run in parallel
        const [
            totalCallsResult,
            redirectedCallsResult,
            totalDurationResult,
            uniqueCallersResult
        ] = await Promise.all([
            // Get total calls count
            LiveSession.countDocuments({
                propertyId: { $in: propertyIds },
                startedOn: {
                    $gte: effectiveStartDate.getTime(),
                    $lte: end.getTime()
                }
            }),

            // Get redirected calls count
            LiveSession.countDocuments({
                propertyId: { $in: propertyIds },
                startedOn: {
                    $gte: effectiveStartDate.getTime(),
                    $lte: end.getTime()
                },
                status: 'REDIRECTED'
            }),

            // Get total duration sum
            LiveSession.aggregate([
                {
                    $match: {
                        propertyId: { $in: propertyIds },
                        startedOn: {
                            $gte: effectiveStartDate.getTime(),
                            $lte: end.getTime()
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalDuration: { $sum: { $ifNull: ['$duration', 0] } }
                    }
                }
            ]),

            // Get unique callers
            LiveSession.distinct('callerPhoneNumber', {
                propertyId: { $in: propertyIds },
                startedOn: {
                    $gte: effectiveStartDate.getTime(),
                    $lte: end.getTime()
                },
                callerPhoneNumber: { $exists: true, $ne: null }
            })
        ]);

        // Extract values from aggregation results
        const totalCalls = totalCallsResult;
        const totalRedirects = redirectedCallsResult;
        const totalSeconds = totalDurationResult.length > 0 ? totalDurationResult[0].totalDuration : 0;
        const uniqueCallers = uniqueCallersResult.filter(Boolean).length;

        return {
            totalCalls: totalCalls,
            averageCallDuration: totalCalls > 0 ? Number((totalSeconds / totalCalls).toFixed(2)) : 0,
            callsRedirected: totalRedirects,
            numberOfDifferentCallers: uniqueCallers
        };
    }

    static async getUserVoipChartData(userId: string, end: Date, start?: Date): Promise<any[]> {
        // Get the earliest property creation date if no start date is provided
        let effectiveStartDate: Date;
        if (!start) {
            // More efficient: directly query properties instead of going through LiveSession
            const earliestProperty = await Property.findOne(
                { userId: userId },
                {},
                { sort: { createdAt: 1 } }
            );
            effectiveStartDate = earliestProperty ? (earliestProperty as any).createdAt : new Date();
        } else {
            effectiveStartDate = start;
        }

        // Get all user properties first
        const userProperties = await Property.find({ userId: userId });
        const propertyNames = userProperties.map(p => p.name);

        // Single aggregation query to get chart data per property per day
        const chartData = await LiveSession.aggregate([
            {
                $lookup: {
                    from: 'properties',
                    let: { propertyId: '$propertyId' },
                    pipeline: [
                        {
                            $addFields: {
                                propertyIdString: { $toString: '$_id' }
                            }
                        },
                        {
                            $match: {
                                $expr: { $eq: ['$propertyIdString', '$$propertyId'] }
                            }
                        }
                    ],
                    as: 'property'
                }
            },
            {
                $unwind: '$property'
            },
            {
                $match: {
                    'property.userId': userId,
                    startedOn: {
                        $gte: effectiveStartDate.getTime(),
                        $lte: end.getTime()
                    }
                }
            },
            {
                $group: {
                    _id: {
                        date: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: { $toDate: '$startedOn' }
                            }
                        },
                        propertyName: '$property.name'
                    },
                    totalDuration: { $sum: '$duration' }
                }
            },
            {
                $group: {
                    _id: '$_id.date',
                    properties: {
                        $push: {
                            propertyName: '$_id.propertyName',
                            totalDuration: '$totalDuration'
                        }
                    }
                }
            },
            {
                $sort: { '_id': 1 }
            }
        ]);

        // Transform the data to the expected format and include all properties
        const result = chartData.map(dayData => {
            const result: any = { date: dayData._id };

            // Initialize all properties with 0
            propertyNames.forEach(propertyName => {
                result[propertyName] = 0;
            });

            // Set actual values for properties that have data
            dayData.properties.forEach((prop: any) => {
                result[prop.propertyName] = prop.totalDuration;
            });

            return result;
        });

        console.log("VoIP Chart data result:", result);
        return result;
    }

    static async getUserWebAnalytics(userId: string, end: Date, start?: Date): Promise<LiveSessionAnalytics> {
        // Get the earliest property creation date if no start date is provided
        let effectiveStartDate: Date;
        if (!start) {
            // More efficient: directly query properties instead of going through WebRTCSession
            const earliestProperty = await Property.findOne(
                { userId: userId },
                {},
                { sort: { createdAt: 1 } }
            );
            effectiveStartDate = earliestProperty ? (earliestProperty as any).createdAt : new Date();
        } else {
            effectiveStartDate = start;
        }

        // Get all user properties
        const userProperties = await Property.find({ userId: userId });
        const propertyIds = userProperties.map(p => (p._id as any).toString());

        // Create multiple async queries to run in parallel
        const [
            totalCallsResult,
            redirectedCallsResult,
            totalDurationResult,
            uniqueCallersResult
        ] = await Promise.all([
            // Get total calls count
            WebRTCSession.countDocuments({
                propertyId: { $in: propertyIds },
                startedOn: {
                    $gte: effectiveStartDate.getTime(),
                    $lte: end.getTime()
                }
            }),

            // Get redirected calls count
            WebRTCSession.countDocuments({
                propertyId: { $in: propertyIds },
                startedOn: {
                    $gte: effectiveStartDate.getTime(),
                    $lte: end.getTime()
                },
                status: 'REDIRECTED'
            }),

            // Get total duration sum
            WebRTCSession.aggregate([
                {
                    $match: {
                        propertyId: { $in: propertyIds },
                        startedOn: {
                            $gte: effectiveStartDate.getTime(),
                            $lte: end.getTime()
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalDuration: { $sum: { $ifNull: ['$duration', 0] } }
                    }
                }
            ]),

            // Get unique callers (using _id as identifier for WebRTC sessions)
            WebRTCSession.distinct('_id', {
                propertyId: { $in: propertyIds },
                startedOn: {
                    $gte: effectiveStartDate.getTime(),
                    $lte: end.getTime()
                }
            })
        ]);

        // Extract values from aggregation results
        const totalCalls = totalCallsResult;
        const totalRedirects = redirectedCallsResult;
        const totalSeconds = totalDurationResult.length > 0 ? totalDurationResult[0].totalDuration : 0;
        const uniqueCallers = uniqueCallersResult.filter(Boolean).length;

        return {
            totalCalls: totalCalls,
            averageCallDuration: totalCalls > 0 ? Number((totalSeconds / totalCalls).toFixed(2)) : 0,
            callsRedirected: totalRedirects,
            numberOfDifferentCallers: uniqueCallers
        };
    }

    static async getUserWebChartData(userId: string, end: Date, start?: Date): Promise<any[]> {
        // Get the earliest property creation date if no start date is provided
        let effectiveStartDate: Date;
        if (!start) {
            // More efficient: directly query properties instead of going through WebRTCSession
            const earliestProperty = await Property.findOne(
                { userId: userId },
                {},
                { sort: { createdAt: 1 } }
            );
            effectiveStartDate = earliestProperty ? (earliestProperty as any).createdAt : new Date();
        } else {
            effectiveStartDate = start;
        }

        // Get all user properties first
        const userProperties = await Property.find({ userId: userId });
        const propertyNames = userProperties.map(p => p.name);

        // Single aggregation query to get chart data per property per day
        const chartData = await WebRTCSession.aggregate([
            {
                $lookup: {
                    from: 'properties',
                    let: { propertyId: '$propertyId' },
                    pipeline: [
                        {
                            $addFields: {
                                propertyIdString: { $toString: '$_id' }
                            }
                        },
                        {
                            $match: {
                                $expr: { $eq: ['$propertyIdString', '$$propertyId'] }
                            }
                        }
                    ],
                    as: 'property'
                }
            },
            {
                $unwind: '$property'
            },
            {
                $match: {
                    'property.userId': userId,
                    startedOn: {
                        $gte: effectiveStartDate.getTime(),
                        $lte: end.getTime()
                    }
                }
            },
            {
                $group: {
                    _id: {
                        date: {
                            $dateToString: {
                                format: "%Y-%m-%d",
                                date: { $toDate: '$startedOn' }
                            }
                        },
                        propertyName: '$property.name'
                    },
                    totalDuration: { $sum: '$duration' }
                }
            },
            {
                $group: {
                    _id: '$_id.date',
                    properties: {
                        $push: {
                            propertyName: '$_id.propertyName',
                            totalDuration: '$totalDuration'
                        }
                    }
                }
            },
            {
                $sort: { '_id': 1 }
            }
        ]);

        // Transform the data to the expected format and include all properties
        const result = chartData.map(dayData => {
            const result: any = { date: dayData._id };

            // Initialize all properties with 0
            propertyNames.forEach(propertyName => {
                result[propertyName] = 0;
            });

            // Set actual values for properties that have data
            dayData.properties.forEach((prop: any) => {
                result[prop.propertyName] = prop.totalDuration;
            });

            return result;
        });

        console.log("WebRTC Chart data result:", result);
        return result;
    }

    static async getUserWebSessions(userId: string, end: Date, start?: Date): Promise<LiveSessionMainInfo[]> {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Get the earliest property creation date if no start date is provided
        let effectiveStartDate: Date;
        if (!start) {
            // More efficient: directly query properties instead of going through WebRTCSession
            const earliestProperty = await Property.findOne(
                { userId: userId },
                {},
                { sort: { createdAt: 1 } }
            );
            effectiveStartDate = earliestProperty ? (earliestProperty as any).createdAt : new Date();
        } else {
            effectiveStartDate = start;
        }

        // Get all user properties
        const userProperties = await Property.find({ userId: userId });
        const propertyIds = userProperties.map(p => (p._id as any).toString());

        // Get all WebRTCSession records for user properties within date range
        const webRTCSessions = await WebRTCSession.find({
            propertyId: { $in: propertyIds },
            startedOn: {
                $gte: effectiveStartDate.getTime(),
                $lte: end.getTime()
            }
        }).sort({ createdAt: -1 });

        // Get property names for mapping
        const propertyMap = new Map(userProperties.map(p => [(p._id as any).toString(), p.name]));

        return webRTCSessions.map(session => ({
            id: session._id?.toString() || '',
            callerPhoneNumber: "7510123456",
            startedOn: session.startedOn,
            duration: session.duration,
            propertyName: propertyMap.get(session.propertyId) || '',
        }));
    }

        static async getUserVoipSessions(
        userId: string,
        end: Date,
        start?: Date,
        page: number = 1,
        limit: number = 20,
        sortBy: string = 'createdAt:desc'
    ): Promise<{ sessions: LiveSessionMainInfo[], pagination: { page: number, limit: number, total: number, totalPages: number } }> {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }

        // Get the earliest property creation date if no start date is provided
        let effectiveStartDate: Date;
        if (!start) {
            // More efficient: directly query properties instead of going through LiveSession
            const earliestProperty = await Property.findOne(
                { userId: userId },
                {},
                { sort: { createdAt: 1 } }
            );
            effectiveStartDate = earliestProperty ? (earliestProperty as any).createdAt : new Date();
        } else {
            effectiveStartDate = start;
        }

        // Get all user properties
        const userProperties = await Property.find({ userId: userId });
        const propertyIds = userProperties.map(p => (p._id as any).toString());

        // Parse sortBy parameter
        const [sortField, sortOrder] = sortBy.split(':');
        const sortDirection = sortOrder === 'desc' ? -1 : 1;
        const sortObject: any = {};
        sortObject[sortField] = sortDirection;

        // Get total count for pagination
        const totalSessions = await LiveSession.countDocuments({
            propertyId: { $in: propertyIds },
            startedOn: {
                $gte: effectiveStartDate.getTime(),
                $lte: end.getTime()
            }
        });

        // Get ALL LiveSession records for user properties within date range, sorted
        const allLiveSessions = await LiveSession.find({
            propertyId: { $in: propertyIds },
            startedOn: {
                $gte: effectiveStartDate.getTime(),
                $lte: end.getTime()
            }
        })
        .sort(sortObject);

        // Apply pagination to the sorted data
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        const liveSessions = allLiveSessions.slice(startIndex, endIndex);

        // Get property names for mapping
        const propertyMap = new Map(userProperties.map(p => [(p._id as any).toString(), p.name]));

        const sessions = liveSessions.map(session => ({
            id: session._id?.toString() || '',
            callerPhoneNumber: session.callerPhoneNumber || '',
            startedOn: session.startedOn,
            duration: session.duration,
            propertyName: propertyMap.get(session.propertyId) || '',
        }));

        const totalPages = Math.ceil(totalSessions / limit);

        return {
            sessions,
            pagination: {
                page,
                limit,
                total: totalSessions,
                totalPages
            }
        };
    }

    static async getUserVoipTranscriptData(sessionId: string): Promise<LiveSessionTranscribeMessage[]> {
        const session = await LiveSession.findById(sessionId);
        if (!session) {
            throw new Error("Session not found");
        }
        return session.transcription || [];
    }

}
