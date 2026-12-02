import { Head, Link, usePage } from "@inertiajs/react";
import { useCallback, useState } from "react";
import { route } from "ziggy-js";
import { useSystemTranslation } from "@/hooks/use-translation";
import { useUnsavedChangesWarning } from "@/hooks/useUnsavedChangesWarning";
import AppLayout from "@/layouts/app-layout";
import { cn } from "@/lib/utils";
import type { SharedData } from "@/types";
import type { PlatformOption, Settings, TimezoneOption } from "@/types/models/settings";
import { settingsSections, type SectionId } from "../../components/sections";
import { AboutSection } from "../../components/sections/AboutSection";
import { BrandingSection } from "../../components/sections/BrandingSection";
import { GeneralSection } from "../../components/sections/GeneralSection";
import { SocialSection } from "../../components/sections/SocialSection";
import { ThemeSection } from "../../components/sections/ThemeSection";

type Props = {
    section: SectionId;
    siteSettings: Settings;
    /** Only sent for the General section. */
    timezones: TimezoneOption[];
    platforms: PlatformOption[];
};

export default function SettingsIndex({ section, siteSettings, timezones, platforms }: Props) {
    const { t } = useSystemTranslation();
    const { lang } = usePage<SharedData>().props;
    const [dirty, setDirty] = useState(false);
    const onDirtyChange = useCallback((value: boolean) => setDirty(value), []);

    useUnsavedChangesWarning(
        dirty,
        t("settings.page.leave_warning", "You have unsaved changes in this section. Leave without saving?"),
    );

    const sections = settingsSections(t);
    const current = sections.find((entry) => entry.id === section) ?? sections[0];
    const pageTitle = t("settings.page_title", "Settings");

    const sectionProps = {
        settings: siteSettings,
        title: current.title,
        description: current.description,
        lang,
        t,
        onDirtyChange,
    };

    return (
        <AppLayout
            breadcrumbs={[
                { title: pageTitle, href: route("system.settings.index") },
                { title: current.title, href: route("system.settings.index", { section: current.id }) },
            ]}
        >
            <Head title={`${current.title} – ${pageTitle}`} />

            <div className="flex flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="space-y-1">
                    <h1 className="text-2xl font-bold tracking-tight">{pageTitle}</h1>
                    <p className="text-muted-foreground">
                        {t("settings.page.description", "Manage how your website looks and behaves.")}
                    </p>
                </div>

                <div className="grid items-start gap-6 xl:grid-cols-[14rem_minmax(0,1fr)]">
                    <nav
                        aria-label={pageTitle}
                        className="flex gap-1 overflow-x-auto [scrollbar-width:none] xl:sticky xl:top-4 xl:flex-col [&::-webkit-scrollbar]:hidden"
                    >
                        {sections.map((entry) => {
                            const active = entry.id === current.id;
                            const Icon = entry.icon;

                            return (
                                <Link
                                    key={entry.id}
                                    href={route("system.settings.index", { section: entry.id })}
                                    aria-current={active ? "page" : undefined}
                                    className={cn(
                                        "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                                        active
                                            ? "bg-accent font-medium text-foreground"
                                            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                                    )}
                                >
                                    <Icon className="size-4 shrink-0" />
                                    <span className="truncate">{entry.title}</span>
                                    {active && dirty && (
                                        <span
                                            className="ms-auto size-2 shrink-0 rounded-full bg-amber-500"
                                            title={t("settings.page.unsaved", "You have unsaved changes")}
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className={cn("min-w-0", current.id !== "theme" && "max-w-4xl")} key={current.id}>
                        {current.id === "general" && <GeneralSection {...sectionProps} timezones={timezones} />}
                        {current.id === "branding" && <BrandingSection {...sectionProps} />}
                        {current.id === "theme" && <ThemeSection {...sectionProps} />}
                        {current.id === "social" && <SocialSection {...sectionProps} platforms={platforms} />}
                        {current.id === "about" && <AboutSection {...sectionProps} />}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
