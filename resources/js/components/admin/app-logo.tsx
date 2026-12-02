import { usePage } from "@inertiajs/react";
import { SharedData } from "@/types";
import AppLogoIcon from "./app-logo-icon";

export default function AppLogo() {
    const { props } = usePage<SharedData>();
    const settings = props.settings;
    const currentLang = props.lang || "en";

    // Get the website name in the current language
    const websiteName =
        settings?.web_name?.[currentLang] ||
        settings?.web_name?.en ||
        "Laravel Starter Kit";

    return (
        <>
            {settings?.logo ? (
                <div className="flex aspect-square size-8 items-center justify-center rounded-md overflow-hidden">
                    <img
                        src={settings.logo.thumb_url || settings.logo.url}
                        alt={websiteName}
                        className="w-full h-full object-cover"
                    />
                </div>
            ) : (
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-md">
                    <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
                </div>
            )}
            <div className="ml-1 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-none font-semibold">
                    {websiteName}
                </span>
            </div>
        </>
    );
}
