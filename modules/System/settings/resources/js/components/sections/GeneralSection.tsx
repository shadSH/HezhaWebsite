import type { TFunction } from "i18next";
import type { Settings, TimezoneOption, Translations } from "@/types/models/settings";
import { FieldRow, SettingsCard } from "../SettingsCard";
import { TimezonePicker } from "../TimezonePicker";
import { TranslatedField } from "../TranslatedField";
import { useSectionForm } from "../useSectionForm";

export type SectionProps = {
    settings: Settings;
    title: string;
    description: string;
    lang: string;
    t: TFunction;
    onDirtyChange: (dirty: boolean) => void;
};

type GeneralForm = {
    web_name: Translations;
    web_title: Translations;
    web_description: Translations;
    timezone: string;
};

export function GeneralSection({
    settings,
    timezones,
    title,
    description,
    lang,
    t,
    onDirtyChange,
}: SectionProps & { timezones: TimezoneOption[] }) {
    const { form, save, discard, errors } = useSectionForm<GeneralForm>(
        "general",
        {
            web_name: { ...settings.web_name },
            web_title: { ...settings.web_title },
            web_description: { ...settings.web_description },
            timezone: settings.timezone,
        },
        { onDirtyChange },
    );

    return (
        <SettingsCard
            title={title}
            description={description}
            t={t}
            dirty={form.isDirty}
            processing={form.processing}
            recentlySuccessful={form.recentlySuccessful}
            onSave={save}
            onDiscard={discard}
        >
            <FieldRow
                label={t("settings.general.name", "Website name")}
                help={t("settings.general.name_help", "Shown in the admin sidebar, the login page and the website.")}
                htmlFor="web-name-en"
            >
                <TranslatedField
                    id="web-name"
                    name="web_name"
                    value={form.data.web_name}
                    onChange={(value) => form.setData("web_name", value)}
                    errors={errors}
                    t={t}
                    maxLength={255}
                    englishRequired
                />
            </FieldRow>

            <FieldRow
                label={t("settings.general.title", "Page title")}
                help={t(
                    "settings.general.title_help",
                    "Shown on browser tabs and as the headline in search results.",
                )}
                htmlFor="web-title-en"
            >
                <TranslatedField
                    id="web-title"
                    name="web_title"
                    value={form.data.web_title}
                    onChange={(value) => form.setData("web_title", value)}
                    errors={errors}
                    t={t}
                    maxLength={255}
                    englishRequired
                />
            </FieldRow>

            <FieldRow
                label={t("settings.general.description", "Description")}
                help={t(
                    "settings.general.description_help",
                    "A short summary used by search engines and when a link is shared. About 150 characters works best.",
                )}
                htmlFor="web-description-en"
            >
                <TranslatedField
                    id="web-description"
                    name="web_description"
                    value={form.data.web_description}
                    onChange={(value) => form.setData("web_description", value)}
                    errors={errors}
                    t={t}
                    multiline
                    maxLength={1000}
                    englishRequired
                />
            </FieldRow>

            <FieldRow
                label={t("settings.general.timezone", "Time zone")}
                help={t(
                    "settings.general.timezone_help",
                    "Dates and times in the admin panel and on the website are shown in this time zone.",
                )}
                htmlFor="timezone"
            >
                <TimezonePicker
                    id="timezone"
                    value={form.data.timezone}
                    options={timezones}
                    onChange={(value) => form.setData("timezone", value)}
                    error={errors.timezone}
                    lang={lang}
                    t={t}
                />
            </FieldRow>
        </SettingsCard>
    );
}
