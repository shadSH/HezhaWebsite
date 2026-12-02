import type { TFunction } from "i18next";
import { Globe2, Info, Paintbrush, Palette, Share2, type LucideIcon } from "lucide-react";

export type SectionId = "general" | "branding" | "theme" | "social" | "about";

type SectionInfo = {
    id: SectionId;
    icon: LucideIcon;
    title: string;
    description: string;
};

/**
 * The sections in the settings sidebar, in order. To add one: add it here,
 * to SettingsSection on the server, and a component in ./sections.
 */
const SECTIONS: SectionInfo[] = [
    {
        id: "general",
        icon: Globe2,
        title: "General",
        description: "Website name, search engine details and time zone.",
    },
    {
        id: "branding",
        icon: Palette,
        title: "Branding",
        description: "The logo shown in the admin panel, login page and browser tab.",
    },
    {
        id: "theme",
        icon: Paintbrush,
        title: "Theme",
        description: "Colors and corner roundness of the admin panel and website, for light and dark mode.",
    },
    {
        id: "social",
        icon: Share2,
        title: "Social media",
        description: "Links to your social media pages, shown on the website.",
    },
    {
        id: "about",
        icon: Info,
        title: "About us",
        description: "The text of the website's About us page.",
    },
];

export function settingsSections(t: TFunction): SectionInfo[] {
    return SECTIONS.map((section) => ({
        ...section,
        title: t(`settings.sections.${section.id}.title`, { defaultValue: section.title }),
        description: t(`settings.sections.${section.id}.description`, {
            defaultValue: section.description,
        }),
    }));
}
