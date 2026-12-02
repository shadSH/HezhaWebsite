import { Head, useForm } from "@inertiajs/react";
import { LoaderCircle } from "lucide-react";
import { FormEventHandler } from "react";

import InputError from "@/components/admin/ui/input-error";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "@/layouts/auth-layout";
import AuthLanguageSwitcher from "@/components/auth/LanguageSwitcher";
import { route } from "ziggy-js";
import { useSystemTranslation } from "@/hooks/use-translation";

type LoginForm = {
    email: string;
    password: string;
    remember: boolean;
};

interface LoginProps {
    status?: string;
}

export default function Login({ status }: LoginProps) {
    const { t } = useSystemTranslation();

    const { data, setData, post, processing, errors, reset } = useForm<
        Required<LoginForm>
    >({
        email: "",
        password: "",
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route("login"), {
            onFinish: () => reset("password"),
        });
    };

    return (
        <>
            {/* Language Switcher - Fixed position, RTL aware */}
            <div className="fixed top-6 right-6 z-50">
                <AuthLanguageSwitcher />
            </div>

            <AuthLayout
                title={t("auth.login_title")}
                description={t("auth.login_description")}
            >
                <Head title={t("auth.login_page_title")} />

                <form className="flex flex-col gap-6" onSubmit={submit}>
                    <div className="grid gap-6">
                        <div className="grid gap-2">
                            <Label htmlFor="email">
                                {t("auth.login_email")}
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                required
                                autoFocus
                                tabIndex={1}
                                autoComplete="email"
                                value={data.email}
                                onChange={(e) =>
                                    setData("email", e.target.value)
                                }
                                placeholder={t("auth.login_email_placeholder")}
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password">
                                {t("auth.login_password")}
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                tabIndex={2}
                                autoComplete="current-password"
                                value={data.password}
                                onChange={(e) =>
                                    setData("password", e.target.value)
                                }
                                placeholder={t(
                                    "auth.login_password_placeholder",
                                )}
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center space-x-3">
                            <Checkbox
                                id="remember"
                                name="remember"
                                checked={data.remember}
                                onClick={() =>
                                    setData("remember", !data.remember)
                                }
                                tabIndex={3}
                            />
                            <Label htmlFor="remember">
                                {t("auth.login_remember_me")}
                            </Label>
                        </div>

                        <Button
                            type="submit"
                            className="mt-4 w-full"
                            tabIndex={4}
                            disabled={processing}
                        >
                            {processing && (
                                <LoaderCircle className="h-4 w-4 animate-spin" />
                            )}
                            {t("auth.login_button")}
                        </Button>
                    </div>
                </form>

                {status && (
                    <div className="mb-4 text-center text-sm font-medium text-green-600">
                        {status}
                    </div>
                )}
            </AuthLayout>
        </>
    );
}
