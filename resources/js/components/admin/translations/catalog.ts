import type { TFunction } from "i18next";

export type TranslationEntry = {
    /** e.g. "menus.builder.add_items" (only shown to developers). */
    key: string;
    /** The English text (or, when editing English, the original text). */
    source: string;
    /** The saved translation in the selected language. */
    value: string;
};

export type LanguageStats = {
    code: string;
    name: string;
    native: string;
    dir: "ltr" | "rtl";
    total: number;
    translated: number;
    missing: number;
    same_as_source: number;
};

export type NamespaceInfo = {
    name: string;
    label: string;
    total: number;
};

export type EntryStatus = "missing" | "same" | "translated";

export type StatusFilter = "all" | "missing" | "same" | "edited";

/**
 * Plain-language names for the top-level groups of keys, so translators see
 * "Menus" or "Login page" instead of "menus" or "auth".
 */
const SECTIONS: Record<string, { title: string; description: string }> = {
    auth: { title: "Login page", description: "The sign-in form and its messages." },
    navigation: { title: "Sidebar", description: "Links in the admin sidebar." },
    common: {
        title: "Shared words",
        description: "Buttons and labels used on many pages, such as Save, Cancel and Delete.",
    },
    dashboard: { title: "Dashboard", description: "The dashboard page." },
    admins: { title: "Admins", description: "The admins list and its forms." },
    categories: { title: "Categories", description: "The categories list and its forms." },
    roles: { title: "Roles", description: "The roles list and assigning permissions." },
    permissions: { title: "Permissions", description: "The permissions list and its forms." },
    menus: { title: "Menus", description: "The menus list and the menu builder." },
    settings: { title: "Site settings", description: "Website name, logo and social links." },
    translations: { title: "Translations", description: "This translations page." },
};

/** "admin_management" -> "Admin management" */
export function humanize(segment: string): string {
    const words = segment.replace(/[_-]+/g, " ").trim();

    return words.charAt(0).toUpperCase() + words.slice(1);
}

export function sectionOf(key: string): string {
    return key.split(".")[0];
}

export function sectionTitle(t: TFunction, section: string): string {
    return t(`translations.sections.${section}.title`, {
        defaultValue: SECTIONS[section]?.title ?? humanize(section),
    });
}

export function sectionDescription(t: TFunction, section: string): string {
    const fallback = SECTIONS[section]?.description;

    return fallback
        ? t(`translations.sections.${section}.description`, { defaultValue: fallback })
        : "";
}

/**
 * Where the text lives inside its section, in plain words:
 * "menus.builder.add_items" -> "Builder".
 */
export function contextOf(key: string): string {
    return key.split(".").slice(1, -1).map(humanize).join(" › ");
}

/** Dynamic parts such as {{count}} that must stay in every translation. */
const PLACEHOLDER = /\{\{\s*[\w.]+\s*\}\}/g;

export function placeholdersOf(text: string): string[] {
    return Array.from(new Set(text.match(PLACEHOLDER) ?? []));
}

/** Placeholders of the source text that the translation is missing. */
export function missingPlaceholders(source: string, value: string): string[] {
    if (value.trim() === "") {
        return [];
    }

    const normalize = (token: string) => token.replace(/\s+/g, "");
    const present = new Set(placeholdersOf(value).map(normalize));

    return placeholdersOf(source).filter((token) => !present.has(normalize(token)));
}

/** Split text into plain parts and placeholder tokens, for highlighting. */
export function splitPlaceholders(text: string): { text: string; token: boolean }[] {
    const parts: { text: string; token: boolean }[] = [];
    let last = 0;

    for (const match of text.matchAll(PLACEHOLDER)) {
        const index = match.index ?? 0;

        if (index > last) {
            parts.push({ text: text.slice(last, index), token: false });
        }

        parts.push({ text: match[0], token: true });
        last = index + match[0].length;
    }

    if (last < text.length) {
        parts.push({ text: text.slice(last), token: false });
    }

    return parts;
}

export function statusOf(entry: TranslationEntry, value: string, isSourceLanguage: boolean): EntryStatus {
    if (value.trim() === "") {
        return "missing";
    }

    if (!isSourceLanguage && entry.source !== "" && value === entry.source) {
        return "same";
    }

    return "translated";
}
