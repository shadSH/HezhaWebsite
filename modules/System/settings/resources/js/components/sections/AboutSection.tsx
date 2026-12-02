import type { Translations } from "@/types/models/settings";
import { FieldRow, SettingsCard } from "../SettingsCard";
import { TranslatedField } from "../TranslatedField";
import { useSectionForm } from "../useSectionForm";
import type { SectionProps } from "./GeneralSection";

type AboutForm = {
    about_title: Translations;
    about_content: Translations;
};

export function AboutSection({ settings, title, description, t, onDirtyChange }: SectionProps) {
    const { form, save, discard, errors } = useSectionForm<AboutForm>(
        "about",
        {
            about_title: { ...settings.about_title },
            about_content: { ...settings.about_content },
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
                label={t("settings.about.heading", "Heading")}
                help={t("settings.about.heading_help", "The title at the top of the About us page.")}
                htmlFor="about-title-en"
            >
                <TranslatedField
                    id="about-title"
                    name="about_title"
                    value={form.data.about_title}
                    onChange={(value) => form.setData("about_title", value)}
                    errors={errors}
                    t={t}
                    maxLength={255}
                />
            </FieldRow>

            <FieldRow
                label={t("settings.about.content", "Text")}
                help={t(
                    "settings.about.content_help",
                    "Who you are and what you do. Leave an empty line between paragraphs.",
                )}
                htmlFor="about-content-en"
            >
                <TranslatedField
                    id="about-content"
                    name="about_content"
                    value={form.data.about_content}
                    onChange={(value) => form.setData("about_content", value)}
                    errors={errors}
                    t={t}
                    multiline
                    rows={10}
                    maxLength={20000}
                />
            </FieldRow>
        </SettingsCard>
    );
}
