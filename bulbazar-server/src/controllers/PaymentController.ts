import {Request, Response} from "express";
import {PaymentService} from "../services/PaymentService";
import {IUser} from "../models/User";
import {UserPayment} from "../models/UserPayment";
import {IUserSubscription, UserSubscription} from "../models/UserSubscription";

export class PaymentController {
    public static async createPaymentSession(req: Request, res: Response): Promise<void> {
        const propertyId = req.params.id;
        const session = await PaymentService.createPaymentSession(propertyId);
        res.status(200).send({url: session.url});
    }

    public static async getPayments(req: Request, res: Response): Promise<void> {
        const principal: IUser = req.principal;
        const payments = await UserPayment.find({userId: principal.id}).sort({paidAt: -1});
        res.status(200).json(payments);
    }

    public static async getSubscriptions(req: Request, res: Response): Promise<void> {
        const principal: IUser = req.principal;
        const subs = await UserSubscription.aggregate([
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
            { $sort: {'createdAt': -1}},
            { $addFields: { propertyName: '$property.name' } },
            { $project: { property: 0 } }
        ]);
        res.status(200).json(subs);
    }

    public static async cancelSubscription(req: Request, res: Response): Promise<void> {
        const subscriptionId = req.params.id;
        const principal: IUser = req.principal;
        const subscription: IUserSubscription | null = await UserSubscription.findById(subscriptionId);
        if (!subscription || subscription.userId !== principal.id) {
            res.status(403);
            return;
        }
        const sub= await PaymentService.cancelSubscription(subscriptionId);
        res.status(200).json(sub);
    }

    public static async restoreSubscription(req: Request, res: Response): Promise<void> {
        const subscriptionId = req.params.id;
        const principal: IUser = req.principal;
        const subscription: IUserSubscription | null = await UserSubscription.findById(subscriptionId);
        if (!subscription || subscription.userId !== principal.id) {
            res.status(403);
            return;
        }
        const sub = await PaymentService.restoreSubscription(subscriptionId);
        res.status(200).json(sub);
    }

    public static async getPastDuePaymentURL(req: Request, res: Response): Promise<void> {
        const subscriptionId = req.params.id;
        const principal: IUser = req.principal;
        const subscription: IUserSubscription | null = await UserSubscription.findById(subscriptionId);
        if (!subscription || subscription.userId !== principal.id) {
            res.status(403);
            return;
        }
        const url = await PaymentService.getPastDuePaymentUrl(subscriptionId);
        res.status(200).json(url);
    }
}