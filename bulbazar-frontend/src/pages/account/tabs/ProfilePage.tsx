import {useRef, useState} from "react";
import {useLanguage} from "@/contexts/language.context";
import {useAuth} from "@/contexts/auth.context";
import {CardHeader, CardTitle, CardDescription, CardContent} from "@/components/ui/card";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {Button} from "@/components/ui/button";
import {toast} from "sonner";
import {AuthService} from "@/lib/auth.service";
import {
    Mail,
    User as UserIcon,
    Lock,
    HelpCircle,
    CreditCard,
    CheckIcon,
    XIcon,
} from "lucide-react";

export default function ProfilePage() {
    const {t} = useLanguage();
    const {principal} = useAuth();

    const [name, setName] = useState(principal?.name ?? "");
    const emailVerified = !!principal?.emailConfirmed;

    const passwordFormRef = useRef<HTMLFormElement>(null);

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget as HTMLFormElement);
        const currentPassword = (formData.get("current-password") as string) || "";
        const newPassword = (formData.get("new-password") as string) || "";
        const confirmPassword = (formData.get("confirm-password") as string) || "";

        if (newPassword !== confirmPassword) {
            toast.error(t("auth.passwordsDoNotMatch"));
            return;
        }

        try {
            await AuthService.updatePassword(principal?.email ?? "", currentPassword, newPassword);
            toast.success(t("auth.passwordUpdated"));
            passwordFormRef.current?.reset();
        } catch (err: any) {
            if (err?.message === "Invalid credentials") {
                toast.error(t("auth.invalidCredentials"));
            } else {
                toast.error(t("auth.passwordResetFailed"));
            }
        }
    };

    const sectionTitleStyle = "text-xl font-bold tracking-wider px-1 my-4";
    const fieldWrap = "space-y-2 max-w-lg";

    return (
        <div className="max-w-3xl px-4 md:px-0 space-y-2 py-2">

            {/* ——— Account ——— */}
            <div>
            <h3 className={sectionTitleStyle}>{t("profile.account")}</h3>

            <section className="rounded-xl py-4 md:py-6 space-y-6 bg-muted/70 pl-8">
                {/* Email (label on top, status badge to the right of label) */}
                <div className={fieldWrap}>
                    <div className="flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            <Label htmlFor="email" className="text-sm">{t("profile.email")}</Label>
                        </div>
                        <span
                            className={[
                                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs",
                                emailVerified ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700",
                            ].join(" ")}
                        >
              {emailVerified ? (
                  <>
                      <CheckIcon className="h-3.5 w-3.5" />
                      {t("profile.verified")}
                  </>
              ) : (
                  <>
                      <XIcon className="h-3.5 w-3.5" />
                      {t("profile.notVerified")}
                  </>
              )}
            </span>
                    </div>
                    <Input id="email" value={principal?.email ?? ""} disabled readOnly />
                </div>

                {/* Name (label on top) */}
                <div className={fieldWrap}>
                    <div className="inline-flex items-center gap-2 text-muted-foreground">
                        <UserIcon className="h-4 w-4"/>
                        <Label htmlFor="name" className="text-sm">{t("profile.name")}</Label>
                    </div>
                    <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t("profile.name") as string}
                    />
                    <div className="max-w-lg">
                        <Button type="submit" className="w-full">
                            {t("common.save")}
                        </Button>
                    </div>
                    {/* Add a Save action here later if you want to persist the name */}
                </div>
            </section>
            </div>

            <div>
                {/* ——— Security (Change Password) ——— */}
                <h3 className={sectionTitleStyle}>{t("profile.security")}</h3>

                <section className="rounded-xl py-4 md:py-6 space-y-4 bg-muted/70 pl-8">
                <CardHeader className="p-0">
                    <CardDescription>{t("account.passwordDescription")}</CardDescription>
                </CardHeader>

                <CardContent className="p-0">
                    <form ref={passwordFormRef} onSubmit={handleUpdatePassword} className="space-y-5">
                        {/* Current password */}
                        <div className={fieldWrap}>
                            <Label htmlFor="current-password" className="text-sm text-muted-foreground">
                                {t("auth.currentPassword")}
                            </Label>
                            <Input
                                id="current-password"
                                name="current-password"
                                type="password"
                                autoComplete="current-password"
                            />
                        </div>

                        {/* New password */}
                        <div className={fieldWrap}>
                            <Label htmlFor="new-password" className="text-sm text-muted-foreground">
                                {t("auth.newPassword")}
                            </Label>
                            <Input
                                id="new-password"
                                name="new-password"
                                type="password"
                                autoComplete="new-password"
                            />
                            <p className="text-xs text-muted-foreground">
                                {t("form.validation.passwordStrength")}
                            </p>
                        </div>

                        {/* Confirm password */}
                        <div className={fieldWrap}>
                            <Label htmlFor="confirm-password" className="text-sm text-muted-foreground">
                                {t("auth.confirmPassword")}
                            </Label>
                            <Input
                                id="confirm-password"
                                name="confirm-password"
                                type="password"
                                autoComplete="new-password"
                            />
                        </div>

                        <div className="max-w-lg">
                            <Button type="submit" className="w-full">
                                {t("common.save")}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </section>
            </div>

            <div>
            {/* ——— Billing & Payment Support ——— */}
            <h3 className={sectionTitleStyle}>{t("profile.billingPayments")}</h3>

            <section className="bg-primary/5 rounded-xl p-4 md:p-6 space-y-3 bg-muted/70 pl-8">
                <div className="inline-flex items-center gap-2">
                    <CreditCard className="h-7 w-7 text-muted-foreground" />
                    <h2 className="text-base font-medium">{t("profile.paymentBilling")}</h2>
                </div>
                <p className="text-sm text-muted-foreground">{t("profile.paymentHelpText")}</p>
                <div>
                    {/* <Button onClick={openPortal}>Manage billing</Button> */}
                    <Button variant="outline" size="xs" asChild>
                        <a href="/support">{t("profile.contactSupport")}</a>
                    </Button>
                </div>
            </section>

            {/* ——— Support ——— */}
            <h3 className={sectionTitleStyle}>{t("profile.support")}</h3>

            <section className="rounded-xl p-4 md:p-6 space-y-3 bg-muted/70 pl-8">
                <div className="inline-flex items-center gap-2">
                    <HelpCircle className="h-5 w-5 text-muted-foreground" />
                    <h2 className="text-base font-medium">{t("profile.anyOtherIssue")}</h2>
                </div>
                <p className="text-sm text-muted-foreground">{t("profile.supportText")}</p>
                <div>
                    <Button variant="outline" size="xs" asChild>
                        <a href="/support">{t("profile.contactSupport")}</a>
                    </Button>
                </div>
            </section>
            </div>

        </div>
    );
}
