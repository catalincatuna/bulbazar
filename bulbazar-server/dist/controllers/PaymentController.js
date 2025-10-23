"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentController = void 0;
const PaymentService_1 = require("../services/PaymentService");
const UserPayment_1 = require("../models/UserPayment");
const UserSubscription_1 = require("../models/UserSubscription");
class PaymentController {
    static async createPaymentSession(req, res) {
        const propertyId = req.params.id;
        const session = await PaymentService_1.PaymentService.createPaymentSession(propertyId);
        res.status(200).send({ url: session.url });
    }
    static async getPayments(req, res) {
        const principal = req.principal;
        const payments = await UserPayment_1.UserPayment.find({ userId: principal.id }).sort({ paidAt: -1 });
        res.status(200).json(payments);
    }
    static async getSubscriptions(req, res) {
        const principal = req.principal;
        const subs = await UserSubscription_1.UserSubscription.aggregate([
            { $match: { userId: principal.id } },
            {
                $lookup: {
                    from: 'properties', // <- exact collection name
                    let: { pid: { $toObjectId: '$propertyId' } }, // cast string -> ObjectId
                    pipeline: [
                        { $match: { $expr: { $eq: ['$_id', '$$pid'] } } },
                        { $project: { name: 1 } }
                    ],
                    as: 'property'
                }
            },
            { $unwind: { path: '$property', preserveNullAndEmptyArrays: true } },
            { $sort: { 'createdAt': -1 } },
            { $addFields: { propertyName: '$property.name' } },
            { $project: { property: 0 } }
        ]);
        res.status(200).json(subs);
    }
    static async cancelSubscription(req, res) {
        const subscriptionId = req.params.id;
        const principal = req.principal;
        const subscription = await UserSubscription_1.UserSubscription.findById(subscriptionId);
        if (!subscription || subscription.userId !== principal.id) {
            res.status(403);
            return;
        }
        const sub = await PaymentService_1.PaymentService.cancelSubscription(subscriptionId);
        res.status(200).json(sub);
    }
    static async restoreSubscription(req, res) {
        const subscriptionId = req.params.id;
        const principal = req.principal;
        const subscription = await UserSubscription_1.UserSubscription.findById(subscriptionId);
        if (!subscription || subscription.userId !== principal.id) {
            res.status(403);
            return;
        }
        const sub = await PaymentService_1.PaymentService.restoreSubscription(subscriptionId);
        res.status(200).json(sub);
    }
    static async getPastDuePaymentURL(req, res) {
        const subscriptionId = req.params.id;
        const principal = req.principal;
        const subscription = await UserSubscription_1.UserSubscription.findById(subscriptionId);
        if (!subscription || subscription.userId !== principal.id) {
            res.status(403);
            return;
        }
        const url = await PaymentService_1.PaymentService.getPastDuePaymentUrl(subscriptionId);
        res.status(200).json(url);
    }
}
exports.PaymentController = PaymentController;
