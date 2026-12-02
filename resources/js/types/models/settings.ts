export type Translations = Record<string, string>;

export type SocialMedia = {
    id: number;
    platform: string;
    url: string;
    icon: string | null;
    is_active: boolean;
    sort_order: number;
    created_at: string;
    updated_at: string;
};

export type LogoPreview = {
    id: number;
    name: string;
    url: string;
    thumb_url: string;
    size: number;
    mime_type: string;
};

/** The settings screen's data (SettingsResource). */
export type Settings = {
    id: number;
    web_name: Translations;
    web_title: Translations;
    web_description: Translations;
    timezone: string;
    about_title: Translations;
    about_content: Translations;
    /** Saved theme (see the theme editor); null = built-in theme. */
    theme: unknown;
    logo_preview: LogoPreview | null;
    social_media: SocialMedia[];
    created_at: string;
    updated_at: string;
};

export type TimezoneOption = {
    value: string;
    label: string;
    /** Seconds from UTC. */
    offset: number;
};

export type PlatformOption = {
    value: string;
    label: string;
};
