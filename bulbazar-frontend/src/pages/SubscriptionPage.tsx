import { useState } from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CreditCard, Check, ArrowRight, Shield } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

const SubscriptionPage = () => {
    const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
    // Mocked subscription status
    const [currentPlan, setCurrentPlan] = useState<null | "basic" | "pro" | "enterprise">("pro");

    const handleChangePlan = (plan: "basic" | "pro" | "enterprise") => {
        setCurrentPlan(plan);
        toast.success(`Successfully switched to ${plan} plan`);
    };

    const handleCancelSubscription = () => {
        if (confirm("Are you sure you want to cancel your subscription? Your AI assistants will stop working at the end of your billing period.")) {
            setCurrentPlan(null);
            toast.info("Your subscription has been cancelled");
        }
    };

    const getDiscountPercentage = () => {
        return 20; // 20% discount for yearly plans
    };

    const getPriceWithDiscount = (basePrice: number) => {
        if (billingCycle === "yearly") {
            return basePrice * 0.8; // 20% discount
        }
        return basePrice;
    };

    return (
        <>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Subscription</h1>
                    <p className="text-muted-foreground">
                        Manage your subscription plan and billing
                    </p>
                </div>
            </div>

            <div className="grid gap-6">
                {currentPlan && (
                    <Alert>
                        <CreditCard className="h-4 w-4" />
                        <AlertTitle>Active Subscription</AlertTitle>
                        <AlertDescription>
                            You are currently on the {currentPlan.charAt(0).toUpperCase() + currentPlan.slice(1)} plan with {billingCycle} billing.
                        </AlertDescription>
                    </Alert>
                )}

                {currentPlan && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Billing Information</CardTitle>
                            <CardDescription>
                                View and update your billing information
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <h3 className="font-medium">Payment Method</h3>
                                    <div className="flex items-center gap-4 p-4 border rounded-md">
                                        <CreditCard className="h-8 w-8 text-muted-foreground" />
                                        <div>
                                            <div className="font-medium">•••• •••• •••• 4242</div>
                                            <div className="text-sm text-muted-foreground">Visa • Expires 12/2025</div>
                                        </div>
                                        <Button variant="outline" size="sm" className="ml-auto">
                                            Update
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="font-medium">Billing Address</h3>
                                    <div className="p-4 border rounded-md">
                                        <div>Jane Smith</div>
                                        <div className="text-sm text-muted-foreground">
                                            123 Main Street<br />
                                            San Francisco, CA 94105<br />
                                            United States
                                        </div>
                                        <Button variant="outline" size="sm" className="mt-2">
                                            Update
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-medium">Billing History</h3>
                                <div className="border rounded-md overflow-hidden">
                                    <table className="min-w-full divide-y divide-border">
                                        <thead className="bg-muted/50">
                                        <tr>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Date</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Description</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Amount</th>
                                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Invoice</th>
                                        </tr>
                                        </thead>
                                        <tbody className="bg-background divide-y divide-border">
                                        <tr>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">May 1, 2025</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">Pro Plan - Monthly</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">$49.00</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <Button variant="ghost" size="sm" className="h-8 px-2 text-primary">
                                                    Download
                                                </Button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">Apr 1, 2025</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">Pro Plan - Monthly</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">$49.00</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <Button variant="ghost" size="sm" className="h-8 px-2 text-primary">
                                                    Download
                                                </Button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">Mar 1, 2025</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">Pro Plan - Monthly</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">$49.00</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <Button variant="ghost" size="sm" className="h-8 px-2 text-primary">
                                                    Download
                                                </Button>
                                            </td>
                                        </tr>
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
};

export default SubscriptionPage;
