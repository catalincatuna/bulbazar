import {useEffect, useState} from "react";
import {PaymentService} from "@/services/PaymentService.ts";
import {UserSubscription} from "@/model/user-subscription.ts";
import {Badge} from "@/components/ui/badge.tsx";
import {toast} from "sonner";
import {format} from "date-fns";
import {SubscriptionStatus} from "@/model/subscription-status.ts";
import {useLanguage} from "@/contexts/language.context.tsx";
import {Button} from "@/components/ui/button";
import ConfirmDialogService from "@/components/confirm-dialog/ConfirmDialogService.ts";
import {Loader2, MoreVertical} from "lucide-react";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu.tsx";

const statusColors: Record<SubscriptionStatus, string> = {
    [SubscriptionStatus.Active]: 'bg-primary',
    [SubscriptionStatus.Ended]: '',
    [SubscriptionStatus.GracePeriod]: 'bg-red-50 text-red-800',
    [SubscriptionStatus.ScheduledCancel]: 'bg-yellow-50 text-yellow-900',
}

const SubscriptionPage = () => {
    const [subscriptions, setSubscriptions] = useState<UserSubscription[] | undefined>(undefined);
    const {t} = useLanguage();

    const fetchSubscriptions = async () => {
        const data = await PaymentService.getUserSubscriptions();
        setSubscriptions(data);
    }

    useEffect(() => {
        fetchSubscriptions();
    }, []);

    const cancelSubscription = (sub: UserSubscription) => {
        return PaymentService.cancelSubscription(sub._id).then(success => {
            toast.success(t('subscriptions.subscriptionCanceled'));
            fetchSubscriptions();
        })
    }

    const restoreSubscription = (sub: UserSubscription) => {
        return PaymentService.restoreSubscription(sub._id).then(success => {
            toast.success(t('subscriptions.subscriptionRestored'));
            fetchSubscriptions();
        })
    }

    const redirectToPastDuePayment = async (sub: UserSubscription) => {
        const url: string = await PaymentService.getPastDuePaymentUrl(sub._id);
        // window.location.href = url;
        window.open(url, '_blank', 'noopener,noreferrer');
    }

    const formatDate = (timestamp?: number) =>
        timestamp ? format(new Date(timestamp), "dd MMM yyyy") : "N/A";

    return (
        <div className="space-y-6">
            {subscriptions?.length === 0 && (
                <div className="text-sm text-muted-foreground py-4">
                    {t('subscriptions.noActiveSubscriptions')}
                </div>
            )}

            {subscriptions && subscriptions?.length > 0 &&
                <div className="w-full">
                    <div className="grid grid-cols-7 gap-4 text-sm font-medium border-b pb-2">
                        <div>{t('subscriptions.subscription')}</div>
                        <div>{t('subscriptions.payment')}</div>
                        <div>{t('subscriptions.property')}</div>
                        <div>{t('subscriptions.status')}</div>
                        <div>{t('subscriptions.started')}</div>
                        <div>{t('subscriptions.validUntil')}</div>
                        <div>{t('subscriptions.actions')}</div>
                    </div>

                    {subscriptions?.map((sub) => (
                        <div key={sub._id} className="grid grid-cols-7 gap-4 py-2 text-sm">
                            <div className="truncate">{t(`subscriptions.type-${sub.type}`)}</div>
                            <div className="truncate">
                                {sub.type === "paid" ? t("subscriptions.card") : t("subscriptions.invitation")}
                            </div>
                            <div className="truncate">{sub.propertyName || '<deleted>'}</div>
                            <div>
                                <Badge
                                    variant={sub.status === "active" ? "default" : "secondary"}
                                    className={`${statusColors[sub.status]} hover:bg-unset`}
                                >
                                    {t(`subscriptions.status-${sub.status}`)}
                                </Badge>
                            </div>
                            <div>{formatDate(sub.startedAt)}</div>
                            <div>{formatDate(sub.validUntil)}</div>

                            {/* Actions (3-dots) */}
                            <div className="flex justify-end">
                                <RowActions
                                    sub={sub}
                                    t={t}
                                    onCancel={() => cancelSubscription(sub)}
                                    onRestore={() => restoreSubscription(sub)}
                                    onPay={() => redirectToPastDuePayment(sub)}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            }
        </div>
    );
};

export default SubscriptionPage;

type ActionButtonProps = {
    onAction: () => Promise<void> | void;   // your async action
    disabled?: boolean;
    children?: any;
    confirm?: {
        title: string;
        description?: string;
        confirmLabel?: string;
        cancelLabel?: string;
    };
} & React.ComponentProps<typeof Button>;


export const ActionButton = ({
                                                  onAction,
                                                  confirm,
                                                  children,
                                                  disabled,
                                                  ...btnProps
                                              }: ActionButtonProps) => {
    const [loading, setLoading] = useState(false);
    const { t } = useLanguage();

    const run = async () => {
        try {
            setLoading(true);
            await onAction();
        } finally {
            setLoading(false);
        }
    };

    const handleClick = async () => {
        if (loading) return;

        if (confirm) {
            ConfirmDialogService.open({
                title: confirm.title,
                description: confirm.description,
                confirmLabel: confirm.confirmLabel ?? t("subscriptions.confirm"),
                cancelLabel: confirm.cancelLabel ?? t("common.cancel"),
                confirmCallback: () => {run();},
            });
            return;
        }

        await run();
    };

    return (
        <Button
            variant="outline"
            {...btnProps}
            onClick={handleClick}
            disabled={loading || disabled}
        >
            {loading && <Loader2 className="mr-2 h-3 w-3 animate-spin" />}
            {children}
        </Button>
    );
};

function RowActions({ sub, t, onCancel, onRestore, onPay }: any) {
    const actions = [];

    if (sub.status === SubscriptionStatus.Active) {
        actions.push({ key: "cancel", label: t("subscriptions.stop"), onClick: onCancel, confirm: true });
    }
    if (sub.status === SubscriptionStatus.ScheduledCancel) {
        actions.push({ key: "restore", label: t("subscriptions.restore"), onClick: onRestore });
    }
    if (sub.status === SubscriptionStatus.GracePeriod) {
        actions.push({ key: "pay", label: t("subscriptions.pay"), onClick: onPay });
        // Optional: allow cancel even in grace period
        // actions.push({ key: "cancel", label: t("subscriptions.stop"), onClick: onCancel, confirm: true });
    }

    if (actions.length === 0) {
        return;
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7">
                    <MoreVertical className="h-4 w-4" />
                    <span className="sr-only">{t("common.moreActions")}</span>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-44">
                {actions.map((a, idx) => {
                    const item = (
                        <DropdownMenuItem key={a.key} onClick={a.onClick} className="cursor-pointer">
                            {a.label}
                        </DropdownMenuItem>
                    );

                    // If you prefer to keep your ActionButton confirm flow:
                    // return (
                    //   <DropdownMenuItem key={a.key} asChild>
                    //     <ActionButton
                    //       variant="ghost"
                    //       className="w-full justify-start text-left"
                    //       confirm={a.confirm ? { title: t("subscriptions.cancelSubscription") } : undefined}
                    //       onAction={a.onClick}
                    //     >
                    //       {a.label}
                    //     </ActionButton>
                    //   </DropdownMenuItem>
                    // );

                    return item;
                })}

                {/* Example separator & extra items if you add more later */}
                {/* <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => ...}>{t("subscriptions.viewInvoices")}</DropdownMenuItem> */}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}