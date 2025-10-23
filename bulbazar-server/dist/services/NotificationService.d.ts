export declare enum AdminNotificationEvent {
    CONTACT_MESSAGE_RECEIVED = 0,
    USER_UPDATE_ERROR = 1,
    USER_REGISTERED = 2,
    CRITICAL_ERROR = 3,
    INTERNAL_ERROR = 4
}
export declare class NotificationService {
    static notifyAdmins(event: AdminNotificationEvent, payload: any): Promise<void>;
}
