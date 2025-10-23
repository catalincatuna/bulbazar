"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketService = void 0;
const Ticket_1 = require("../models/Ticket");
class TicketService {
    static async createTicket(request) {
        const ticket = await Ticket_1.Ticket.create({
            email: request.email,
            title: request.title,
            description: request.description,
            priority: request.priority,
            category: request.category,
            status: 'open'
        });
        return ticket;
    }
    static async getUserTickets(userId, options = {}) {
        const page = options.page || 1;
        const perPage = options.perPage || 10;
        const skip = (page - 1) * perPage;
        const sortBy = options.sortBy || 'createdAt';
        const sortOrder = options.sortOrder === 'asc' ? 1 : -1;
        // Build query
        let query = { userId };
        if (options.status) {
            query.status = options.status;
        }
        if (options.priority) {
            query.priority = options.priority;
        }
        if (options.category) {
            query.category = options.category;
        }
        if (options.search) {
            query.$or = [
                { title: { $regex: options.search, $options: 'i' } },
                { description: { $regex: options.search, $options: 'i' } }
            ];
        }
        const tickets = await Ticket_1.Ticket.find(query)
            .sort({ [sortBy]: sortOrder })
            .skip(skip)
            .limit(perPage);
        const total = await Ticket_1.Ticket.countDocuments(query);
        return { tickets, total };
    }
    static async getTicketById(ticketId, userId) {
        return Ticket_1.Ticket.findOne({ _id: ticketId, userId });
    }
    static async updateTicket(ticketId, userId, updates) {
        const allowedFields = ['title', 'description', 'priority', 'category', 'tags'];
        const updatePayload = {};
        for (const field of allowedFields) {
            if (updates[field] != null) {
                updatePayload[field] = updates[field];
            }
        }
        return Ticket_1.Ticket.findOneAndUpdate({ _id: ticketId, userId }, { $set: updatePayload }, { new: true });
    }
    static async updateTicketStatus(ticketId, userId, status) {
        const updatePayload = { status };
        if (status === 'resolved' || status === 'closed') {
            updatePayload.resolvedAt = new Date();
        }
        return Ticket_1.Ticket.findOneAndUpdate({ _id: ticketId, userId }, { $set: updatePayload }, { new: true });
    }
    static async deleteTicket(ticketId, userId) {
        const result = await Ticket_1.Ticket.deleteOne({ _id: ticketId, userId });
        return result.deletedCount > 0;
    }
    static async countTickets(options) {
        const searchFilter = {};
        const searchValue = options.filter?.search;
        if (searchValue) {
            searchFilter.$or = [
                { title: { $regex: searchValue, $options: 'i' } },
                { description: { $regex: searchValue, $options: 'i' } }
            ];
        }
        return Ticket_1.Ticket.countDocuments(searchFilter);
    }
    static async getAllTickets(options) {
        const { start, end, sort, filter } = options;
        const matchStage = {};
        if (filter?.search) {
            matchStage['$or'] = [
                { title: { $regex: filter.search, $options: 'i' } },
                { description: { $regex: filter.search, $options: 'i' } }
            ];
        }
        if (filter?.status) {
            matchStage.status = filter.status;
        }
        if (filter?.priority) {
            matchStage.priority = filter.priority;
        }
        if (filter?.category) {
            matchStage.category = filter.category;
        }
        const tickets = await Ticket_1.Ticket.aggregate([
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
                $project: {
                    id: 1,
                    title: 1,
                    description: 1,
                    priority: 1,
                    status: 1,
                    category: 1,
                    createdAt: 1,
                    updatedAt: 1,
                    userId: 1,
                    userName: 1,
                    userEmail: 1,
                    assignedTo: 1
                }
            },
            { $sort: { [sort[0]]: sort[1] === 'ASC' ? 1 : -1 } },
            { $skip: start },
            { $limit: end },
        ]);
        return tickets;
    }
    static async getTicketByIdAdmin(ticketId) {
        return Ticket_1.Ticket.findById(ticketId)
            .populate('userId', 'name email')
            .populate('assignedTo', 'name email');
    }
    static async assignTicket(ticketId, assignedToUserId) {
        return Ticket_1.Ticket.findByIdAndUpdate(ticketId, {
            $set: {
                assignedTo: assignedToUserId,
                status: 'in_progress'
            }
        }, { new: true }).populate('userId', 'name email companyName')
            .populate('assignedTo', 'name email');
    }
    static async updateTicketAdmin(ticketId, updates) {
        const allowedFields = ['title', 'description', 'status', 'priority', 'category', 'assignedTo', 'tags'];
        const updatePayload = {};
        for (const field of allowedFields) {
            if (updates[field] != null) {
                updatePayload[field] = updates[field];
            }
        }
        // Set resolvedAt when status changes to resolved
        if (updates.status && updates.status === 'resolved') {
            updatePayload.resolvedAt = new Date();
        }
        else if (updates.status && updates.status !== 'resolved') {
            updatePayload.resolvedAt = undefined;
        }
        return Ticket_1.Ticket.findByIdAndUpdate(ticketId, { $set: updatePayload }, { new: true, runValidators: true }).populate('userId', 'name email companyName')
            .populate('assignedTo', 'name email');
    }
    static async deleteTicketAdmin(ticketId) {
        const result = await Ticket_1.Ticket.findByIdAndDelete(ticketId);
        return result !== null;
    }
}
exports.TicketService = TicketService;
