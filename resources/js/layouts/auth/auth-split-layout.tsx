import AppLogoIcon from "@/components/admin/app-logo-icon";
import { type SharedData } from "resources/js/types";
import { Link, usePage } from "@inertiajs/react";
import { type PropsWithChildren } from "react";
import { route } from "ziggy-js";

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

export default function AuthSplitLayout({
    children,
    title,
    description,
}: PropsWithChildren<AuthLayoutProps>) {
    const { name, quote, settings, lang } = usePage<SharedData>().props;

    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            <div className="bg-muted relative hidden h-full flex-col p-10 text-white lg:flex ltr:dark:border-r rtl:dark:border-l ltr:order-1 rtl:order-2">
                <div className="absolute inset-0 bg-zinc-900" />
                <Link
                    href={route("website.index")}
                    className="relative z-20 flex items-center text-lg font-medium"
                >
                    {settings?.logo ? (
                        <img
                            src={settings.logo.thumb_url || settings.logo.url}
                            alt={settings.logo.name || "Logo"}
                            className="ltr:mr-2 rtl:ml-2 size-8 object-contain"
                        />
                    ) : (
                        <AppLogoIcon className="ltr:mr-2 rtl:ml-2 size-8 fill-current text-white" />
                    )}
                    {settings?.web_name?.[lang] ||
                        settings?.web_name?.en ||
                        name}
                </Link>
                {quote && (
                    <div className="relative z-20 mt-auto">
                        <blockquote className="space-y-2">
                            <p className="text-lg">
                                &ldquo;{quote.message}&rdquo;
                            </p>
                            <footer className="text-sm text-neutral-300">
                                {quote.author}
                            </footer>
                        </blockquote>
                    </div>
                )}
            </div>
            <div className="w-full lg:p-8 ltr:order-2 rtl:order-1">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
                    <Link
                        href={route("website.index")}
                        className="relative z-20 flex items-center justify-center lg:hidden"
                    >
                        {settings?.logo ? (
                            <img
                                src={
                                    settings.logo.thumb_url || settings.logo.url
                                }
                                alt={settings.logo.name || "Logo"}
                                className="h-10 object-contain sm:h-12"
                            />
                        ) : (
                            <AppLogoIcon className="h-10 fill-current text-black sm:h-12" />
                        )}
                    </Link>
                    <div className="flex flex-col items-start gap-2 text-left sm:items-center sm:text-center">
                        <h1 className="text-xl font-medium">{title}</h1>
                        <p className="text-muted-foreground text-sm text-balance">
                            {description}
                        </p>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    );
}
