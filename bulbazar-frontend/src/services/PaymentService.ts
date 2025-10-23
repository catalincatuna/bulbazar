import {axiosInstance} from "@/lib/axios.config.ts";
import {UserPayment} from "@/model/user-payment.ts";
import {UserSubscription} from "@/model/user-subscription.ts";

export class PaymentService {

    public static async getUserPayments(): Promise<UserPayment[]> {
        const response = await axiosInstance.get<UserPayment[]>(`/user/payments`);
        return response.data;
    }

    public static async getUserSubscriptions(): Promise<UserSubscription[]> {
        const response = await axiosInstance.get<UserSubscription[]>(`/user/subscriptions`);
        return response.data;
    }

    public static async cancelSubscription(subscriptionId: string): Promise<void> {
        await axiosInstance.post<UserSubscription>(`/subscriptions/${subscriptionId}/cancel`);
    }

    public static async restoreSubscription(subscriptionId: string): Promise<void> {
        await axiosInstance.post<UserSubscription>(`/subscriptions/${subscriptionId}/restore`);
    }

    public static async getPastDuePaymentUrl(subscriptionId: string): Promise<string> {
        const response = await axiosInstance.post<string>(`/subscriptions/${subscriptionId}/past-due-payment`);
        return response.data;
    }



}