/**
 * Theme tokens: the CSS variables of resources/css/app.css that a theme can
 * change (kept in sync with App\Support\ThemeCss::TOKENS on the server).
 */

export const TOKENS = [
    "background", "foreground",
    "card", "card-foreground",
    "popover", "popover-foreground",
    "primary", "primary-foreground",
    "secondary", "secondary-foreground",
    "muted", "muted-foreground",
    "accent", "accent-foreground",
    "destructive", "destructive-foreground",
    "border", "input", "ring",
    "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
    "sidebar", "sidebar-foreground",
    "sidebar-primary", "sidebar-primary-foreground",
    "sidebar-accent", "sidebar-accent-foreground",
    "sidebar-border", "sidebar-ring",
] as const;

export type Token = (typeof TOKENS)[number];

export type ThemeColors = Record<Token, string>;

export type ThemeMode = "light" | "dark";

export type ThemeValue = {
    /** Preset the theme started from (for the picker); null when customised from scratch. */
    preset: string | null;
    radius: string;
    light: ThemeColors;
    dark: ThemeColors;
};

/** Groups shown in the editor, with plain-language names. */
export const GROUPS: { id: string; title: string; hint: string; tokens: { token: Token; label: string }[] }[] = [
    {
        id: "primary",
        title: "Primary",
        hint: "Main buttons, links and highlights.",
        tokens: [
            { token: "primary", label: "Primary" },
            { token: "primary-foreground", label: "Text on primary" },
        ],
    },
    {
        id: "secondary",
        title: "Secondary",
        hint: "Secondary buttons.",
        tokens: [
            { token: "secondary", label: "Secondary" },
            { token: "secondary-foreground", label: "Text on secondary" },
        ],
    },
    {
        id: "accent",
        title: "Accent",
        hint: "Hovered and selected items in menus and lists.",
        tokens: [
            { token: "accent", label: "Accent" },
            { token: "accent-foreground", label: "Text on accent" },
        ],
    },
    {
        id: "base",
        title: "Page",
        hint: "The page background and its text.",
        tokens: [
            { token: "background", label: "Background" },
            { token: "foreground", label: "Text" },
        ],
    },
    {
        id: "card",
        title: "Card",
        hint: "Cards and panels.",
        tokens: [
            { token: "card", label: "Card" },
            { token: "card-foreground", label: "Text on card" },
        ],
    },
    {
        id: "popover",
        title: "Popover",
        hint: "Dropdowns, menus and pop-ups.",
        tokens: [
            { token: "popover", label: "Popover" },
            { token: "popover-foreground", label: "Text on popover" },
        ],
    },
    {
        id: "muted",
        title: "Muted",
        hint: "Quiet backgrounds and secondary text.",
        tokens: [
            { token: "muted", label: "Muted" },
            { token: "muted-foreground", label: "Muted text" },
        ],
    },
    {
        id: "destructive",
        title: "Destructive",
        hint: "Delete buttons and error messages.",
        tokens: [
            { token: "destructive", label: "Destructive" },
            { token: "destructive-foreground", label: "Destructive text" },
        ],
    },
    {
        id: "border",
        title: "Borders & inputs",
        hint: "Lines, form fields and the focus outline.",
        tokens: [
            { token: "border", label: "Border" },
            { token: "input", label: "Input border" },
            { token: "ring", label: "Focus ring" },
        ],
    },
    {
        id: "chart",
        title: "Charts",
        hint: "The colors of chart series, in order.",
        tokens: [
            { token: "chart-1", label: "Chart 1" },
            { token: "chart-2", label: "Chart 2" },
            { token: "chart-3", label: "Chart 3" },
            { token: "chart-4", label: "Chart 4" },
            { token: "chart-5", label: "Chart 5" },
        ],
    },
    {
        id: "sidebar",
        title: "Sidebar",
        hint: "The admin panel's side menu.",
        tokens: [
            { token: "sidebar", label: "Background" },
            { token: "sidebar-foreground", label: "Text" },
            { token: "sidebar-primary", label: "Primary" },
            { token: "sidebar-primary-foreground", label: "Text on primary" },
            { token: "sidebar-accent", label: "Hover / selected" },
            { token: "sidebar-accent-foreground", label: "Hover / selected text" },
            { token: "sidebar-border", label: "Border" },
            { token: "sidebar-ring", label: "Focus ring" },
        ],
    },
];

/** The built-in theme (the values in resources/css/app.css). */
export const DEFAULT_THEME: ThemeValue = {
    preset: "default",
    radius: "0.625rem",
    light: {
        background: "oklch(1 0 0)",
        foreground: "oklch(0.145 0 0)",
        card: "oklch(1 0 0)",
        "card-foreground": "oklch(0.145 0 0)",
        popover: "oklch(1 0 0)",
        "popover-foreground": "oklch(0.145 0 0)",
        primary: "oklch(0.205 0 0)",
        "primary-foreground": "oklch(0.985 0 0)",
        secondary: "oklch(0.97 0 0)",
        "secondary-foreground": "oklch(0.205 0 0)",
        muted: "oklch(0.97 0 0)",
        "muted-foreground": "oklch(0.556 0 0)",
        accent: "oklch(0.97 0 0)",
        "accent-foreground": "oklch(0.205 0 0)",
        destructive: "oklch(0.577 0.245 27.325)",
        "destructive-foreground": "oklch(0.577 0.245 27.325)",
        border: "oklch(0.922 0 0)",
        input: "oklch(0.922 0 0)",
        ring: "oklch(0.87 0 0)",
        "chart-1": "oklch(0.646 0.222 41.116)",
        "chart-2": "oklch(0.6 0.118 184.704)",
        "chart-3": "oklch(0.398 0.07 227.392)",
        "chart-4": "oklch(0.828 0.189 84.429)",
        "chart-5": "oklch(0.769 0.188 70.08)",
        sidebar: "oklch(0.985 0 0)",
        "sidebar-foreground": "oklch(0.145 0 0)",
        "sidebar-primary": "oklch(0.205 0 0)",
        "sidebar-primary-foreground": "oklch(0.985 0 0)",
        "sidebar-accent": "oklch(0.97 0 0)",
        "sidebar-accent-foreground": "oklch(0.205 0 0)",
        "sidebar-border": "oklch(0.922 0 0)",
        "sidebar-ring": "oklch(0.87 0 0)",
    },
    dark: {
        background: "oklch(0.145 0 0)",
        foreground: "oklch(0.985 0 0)",
        card: "oklch(0.145 0 0)",
        "card-foreground": "oklch(0.985 0 0)",
        popover: "oklch(0.145 0 0)",
        "popover-foreground": "oklch(0.985 0 0)",
        primary: "oklch(0.985 0 0)",
        "primary-foreground": "oklch(0.205 0 0)",
        secondary: "oklch(0.269 0 0)",
        "secondary-foreground": "oklch(0.985 0 0)",
        muted: "oklch(0.269 0 0)",
        "muted-foreground": "oklch(0.708 0 0)",
        accent: "oklch(0.269 0 0)",
        "accent-foreground": "oklch(0.985 0 0)",
        destructive: "oklch(0.396 0.141 25.723)",
        "destructive-foreground": "oklch(0.637 0.237 25.331)",
        border: "oklch(0.269 0 0)",
        input: "oklch(0.269 0 0)",
        ring: "oklch(0.439 0 0)",
        "chart-1": "oklch(0.488 0.243 264.376)",
        "chart-2": "oklch(0.696 0.17 162.48)",
        "chart-3": "oklch(0.769 0.188 70.08)",
        "chart-4": "oklch(0.627 0.265 303.9)",
        "chart-5": "oklch(0.645 0.246 16.439)",
        sidebar: "oklch(0.205 0 0)",
        "sidebar-foreground": "oklch(0.985 0 0)",
        "sidebar-primary": "oklch(0.985 0 0)",
        "sidebar-primary-foreground": "oklch(0.205 0 0)",
        "sidebar-accent": "oklch(0.269 0 0)",
        "sidebar-accent-foreground": "oklch(0.985 0 0)",
        "sidebar-border": "oklch(0.269 0 0)",
        "sidebar-ring": "oklch(0.439 0 0)",
    },
};

/**
 * Same rule as the server: #hex or a color function with numbers, units and
 * plain words only (nothing that could break out of the CSS).
 */
const COLOR = /^(#[0-9a-f]{3,8}|(oklch|oklab|lch|lab|hsl|hsla|rgb|rgba)\([0-9a-z.%+\-/,\s]{1,80}\))$/i;

export function isThemeColor(value: string): boolean {
    return COLOR.test(value.trim()) && (typeof CSS === "undefined" || CSS.supports("color", value.trim()));
}

/**
 * Inline style that applies a theme to one element and its children (used
 * by the preview). Tailwind reads "--color-*" variables, so both are set.
 */
export function themeStyle(colors: ThemeColors, radius: string): Record<string, string> {
    const style: Record<string, string> = {
        "--radius": radius,
        "--radius-lg": radius,
        "--radius-md": `calc(${radius} - 2px)`,
        "--radius-sm": `calc(${radius} - 4px)`,
    };

    for (const token of TOKENS) {
        if (isThemeColor(colors[token])) {
            style[`--${token}`] = colors[token];
            style[`--color-${token}`] = colors[token];
        }
    }

    return style;
}
