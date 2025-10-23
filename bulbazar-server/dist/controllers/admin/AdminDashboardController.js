"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminDashboardController = void 0;
const User_1 = require("../../models/User");
const Property_1 = require("../../models/Property");
const Ticket_1 = require("../../models/Ticket");
const SecurityUtils_1 = require("../../core/SecurityUtils");
class AdminDashboardController {
    static async getStats(req, res) {
        try {
            SecurityUtils_1.SecurityUtils.assertAdminRequest(req);
            // Get current date and date 30 days ago
            const now = new Date();
            const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            // User statistics
            const totalUsers = await User_1.User.countDocuments();
            const newUsersThisMonth = await User_1.User.countDocuments({
                createdAt: { $gte: thirtyDaysAgo }
            });
            const confirmedUsers = await User_1.User.countDocuments({ emailConfirmed: true });
            const adminUsers = await User_1.User.countDocuments({ isAdmin: true });
            // Property statistics
            const totalProperties = await Property_1.Property.countDocuments();
            const activeProperties = await Property_1.Property.countDocuments({ subscriptionStatus: 'active' });
            const inactiveProperties = await Property_1.Property.countDocuments({ subscriptionStatus: 'inactive' });
            const expiredProperties = await Property_1.Property.countDocuments({ subscriptionStatus: 'expired' });
            const propertiesWithPhone = await Property_1.Property.countDocuments({ phoneAllocationStatus: 'allocated' });
            // Ticket statistics
            const totalTickets = await Ticket_1.Ticket.countDocuments();
            const openTickets = await Ticket_1.Ticket.countDocuments({ status: 'open' });
            const inProgressTickets = await Ticket_1.Ticket.countDocuments({ status: 'in_progress' });
            const resolvedTickets = await Ticket_1.Ticket.countDocuments({ status: 'resolved' });
            const closedTickets = await Ticket_1.Ticket.countDocuments({ status: 'closed' });
            // Recent activity (last 7 days)
            const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const recentUsers = await User_1.User.countDocuments({
                createdAt: { $gte: sevenDaysAgo }
            });
            const recentProperties = await Property_1.Property.countDocuments({
                createdAt: { $gte: sevenDaysAgo }
            });
            const recentTickets = await Ticket_1.Ticket.countDocuments({
                createdAt: { $gte: sevenDaysAgo }
            });
            // Top ticket categories
            const ticketCategories = await Ticket_1.Ticket.aggregate([
                {
                    $group: {
                        _id: '$category',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 5 }
            ]);
            // Top ticket priorities
            const ticketPriorities = await Ticket_1.Ticket.aggregate([
                {
                    $group: {
                        _id: '$priority',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } }
            ]);
            // Properties by country
            const propertiesByCountry = await Property_1.Property.aggregate([
                {
                    $group: {
                        _id: '$country',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]);
            // Monthly user growth (last 6 months)
            const monthlyUserGrowth = [];
            for (let i = 5; i >= 0; i--) {
                const startDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const endDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
                const count = await User_1.User.countDocuments({
                    createdAt: { $gte: startDate, $lte: endDate }
                });
                monthlyUserGrowth.push({
                    month: startDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
                    count
                });
            }
            res.json({
                users: {
                    total: totalUsers,
                    newThisMonth: newUsersThisMonth,
                    confirmed: confirmedUsers,
                    admins: adminUsers,
                    recent: recentUsers
                },
                properties: {
                    total: totalProperties,
                    active: activeProperties,
                    inactive: inactiveProperties,
                    expired: expiredProperties,
                    withPhone: propertiesWithPhone,
                    recent: recentProperties
                },
                tickets: {
                    total: totalTickets,
                    open: openTickets,
                    inProgress: inProgressTickets,
                    resolved: resolvedTickets,
                    closed: closedTickets,
                    recent: recentTickets,
                    categories: ticketCategories,
                    priorities: ticketPriorities
                },
                analytics: {
                    propertiesByCountry,
                    monthlyUserGrowth
                }
            });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
exports.AdminDashboardController = AdminDashboardController;
