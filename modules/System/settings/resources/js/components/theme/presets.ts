import { DEFAULT_THEME, type ThemeColors, type ThemeValue } from "./tokens";

/**
 * Ready-made themes. They are built from Tailwind CSS's color palette
 * (OKLCH values): a neutral grey family for surfaces plus one accent color.
 */

type Scale = Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950, string>;
type AccentScale = Record<100 | 300 | 400 | 500 | 600 | 700 | 950, string>;

const ok = (l: number, c: number, h: number) => `oklch(${l} ${c} ${h})`;

const GREYS: Record<"neutral" | "slate" | "zinc" | "stone", Scale> = {
    neutral: {
        50: ok(0.985, 0, 0), 100: ok(0.97, 0, 0), 200: ok(0.922, 0, 0), 300: ok(0.87, 0, 0),
        400: ok(0.708, 0, 0), 500: ok(0.556, 0, 0), 600: ok(0.439, 0, 0), 700: ok(0.371, 0, 0),
        800: ok(0.269, 0, 0), 900: ok(0.205, 0, 0), 950: ok(0.145, 0, 0),
    },
    slate: {
        50: ok(0.984, 0.003, 247.858), 100: ok(0.968, 0.007, 247.896), 200: ok(0.929, 0.013, 255.508),
        300: ok(0.869, 0.022, 252.894), 400: ok(0.704, 0.04, 256.788), 500: ok(0.554, 0.046, 257.417),
        600: ok(0.446, 0.043, 257.281), 700: ok(0.372, 0.044, 257.287), 800: ok(0.279, 0.041, 260.031),
        900: ok(0.208, 0.042, 265.755), 950: ok(0.129, 0.042, 264.695),
    },
    zinc: {
        50: ok(0.985, 0, 0), 100: ok(0.967, 0.001, 286.375), 200: ok(0.92, 0.004, 286.32),
        300: ok(0.871, 0.006, 286.286), 400: ok(0.705, 0.015, 286.067), 500: ok(0.552, 0.016, 285.938),
        600: ok(0.442, 0.017, 285.786), 700: ok(0.37, 0.013, 285.805), 800: ok(0.274, 0.006, 286.033),
        900: ok(0.21, 0.006, 285.885), 950: ok(0.141, 0.005, 285.823),
    },
    stone: {
        50: ok(0.985, 0.001, 106.423), 100: ok(0.97, 0.001, 106.424), 200: ok(0.923, 0.003, 48.717),
        300: ok(0.869, 0.005, 56.366), 400: ok(0.709, 0.01, 56.259), 500: ok(0.553, 0.013, 58.071),
        600: ok(0.444, 0.011, 73.639), 700: ok(0.374, 0.01, 67.558), 800: ok(0.268, 0.007, 34.298),
        900: ok(0.216, 0.006, 56.043), 950: ok(0.147, 0.004, 49.25),
    },
};

const ACCENTS: Record<string, AccentScale> = {
    blue: {
        100: ok(0.932, 0.032, 255.585), 300: ok(0.809, 0.105, 251.813), 400: ok(0.707, 0.165, 254.624),
        500: ok(0.623, 0.214, 259.815), 600: ok(0.546, 0.245, 262.881), 700: ok(0.488, 0.243, 264.376),
        950: ok(0.282, 0.091, 267.935),
    },
    green: {
        100: ok(0.962, 0.044, 156.743), 300: ok(0.871, 0.15, 154.449), 400: ok(0.792, 0.209, 151.711),
        500: ok(0.723, 0.219, 149.579), 600: ok(0.627, 0.194, 149.214), 700: ok(0.527, 0.154, 150.069),
        950: ok(0.266, 0.065, 152.934),
    },
    rose: {
        100: ok(0.941, 0.03, 12.58), 300: ok(0.81, 0.117, 11.638), 400: ok(0.712, 0.194, 13.428),
        500: ok(0.645, 0.246, 16.439), 600: ok(0.586, 0.253, 17.585), 700: ok(0.514, 0.222, 16.935),
        950: ok(0.271, 0.105, 12.094),
    },
    orange: {
        100: ok(0.954, 0.038, 75.164), 300: ok(0.837, 0.128, 66.29), 400: ok(0.75, 0.183, 55.934),
        500: ok(0.705, 0.213, 47.604), 600: ok(0.646, 0.222, 41.116), 700: ok(0.553, 0.195, 38.402),
        950: ok(0.266, 0.079, 36.259),
    },
    violet: {
        100: ok(0.943, 0.029, 294.588), 300: ok(0.811, 0.111, 293.571), 400: ok(0.702, 0.183, 293.541),
        500: ok(0.606, 0.25, 292.717), 600: ok(0.541, 0.281, 293.009), 700: ok(0.491, 0.27, 292.581),
        950: ok(0.283, 0.141, 291.089),
    },
    amber: {
        100: ok(0.962, 0.059, 95.617), 300: ok(0.879, 0.169, 91.605), 400: ok(0.828, 0.189, 84.429),
        500: ok(0.769, 0.188, 70.08), 600: ok(0.666, 0.179, 58.318), 700: ok(0.555, 0.163, 48.998),
        950: ok(0.279, 0.077, 45.635),
    },
    teal: {
        100: ok(0.953, 0.051, 180.801), 300: ok(0.855, 0.138, 181.071), 400: ok(0.777, 0.152, 181.912),
        500: ok(0.704, 0.14, 182.503), 600: ok(0.6, 0.118, 184.704), 700: ok(0.511, 0.096, 186.391),
        950: ok(0.277, 0.046, 192.524),
    },
    indigo: {
        100: ok(0.93, 0.034, 272.788), 300: ok(0.785, 0.115, 274.713), 400: ok(0.673, 0.182, 276.935),
        500: ok(0.585, 0.233, 277.117), 600: ok(0.511, 0.262, 276.966), 700: ok(0.457, 0.24, 277.023),
        950: ok(0.257, 0.09, 281.288),
    },
    pink: {
        100: ok(0.948, 0.028, 342.258), 300: ok(0.823, 0.12, 346.018), 400: ok(0.718, 0.202, 349.761),
        500: ok(0.656, 0.241, 354.308), 600: ok(0.592, 0.249, 0.584), 700: ok(0.525, 0.223, 3.958),
        950: ok(0.284, 0.109, 3.907),
    },
};

const RED = { 400: ok(0.704, 0.191, 22.216), 500: ok(0.637, 0.237, 25.331), 600: ok(0.577, 0.245, 27.325) };
const WHITE = ok(1, 0, 0);
const BORDER_DARK = "oklch(1 0 0 / 10%)";
const INPUT_DARK = "oklch(1 0 0 / 15%)";

/** Chart colors: the accent first, then colors that sit well next to it. */
const CHART_COMPANIONS = [
    ACCENTS.teal[500], ACCENTS.amber[400], ACCENTS.violet[400], ACCENTS.rose[400], ACCENTS.blue[400],
];

function charts(accent: AccentScale, mode: "light" | "dark"): string[] {
    const first = mode === "light" ? accent[600] : accent[500];
    const rest = CHART_COMPANIONS.filter((color) => !Object.values(accent).includes(color));

    return [first, accent[300], ...rest].slice(0, 5);
}

function build(
    greyName: keyof typeof GREYS,
    accent: AccentScale,
    { darkTextOnPrimary = false, radius = "0.625rem" }: { darkTextOnPrimary?: boolean; radius?: string } = {},
): Omit<ThemeValue, "preset"> {
    const g = GREYS[greyName];

    const light: ThemeColors = {
        background: WHITE,
        foreground: g[950],
        card: WHITE,
        "card-foreground": g[950],
        popover: WHITE,
        "popover-foreground": g[950],
        primary: darkTextOnPrimary ? accent[500] : accent[600],
        "primary-foreground": darkTextOnPrimary ? g[950] : g[50],
        secondary: g[100],
        "secondary-foreground": g[900],
        muted: g[100],
        "muted-foreground": g[500],
        accent: accent[100],
        "accent-foreground": accent[700],
        destructive: RED[600],
        "destructive-foreground": RED[600],
        border: g[200],
        input: g[200],
        ring: accent[400],
        ...chartTokens(charts(accent, "light")),
        sidebar: g[50],
        "sidebar-foreground": g[950],
        "sidebar-primary": darkTextOnPrimary ? accent[500] : accent[600],
        "sidebar-primary-foreground": darkTextOnPrimary ? g[950] : g[50],
        "sidebar-accent": accent[100],
        "sidebar-accent-foreground": accent[700],
        "sidebar-border": g[200],
        "sidebar-ring": accent[400],
    };

    const dark: ThemeColors = {
        background: g[950],
        foreground: g[50],
        card: g[900],
        "card-foreground": g[50],
        popover: g[900],
        "popover-foreground": g[50],
        primary: accent[500],
        "primary-foreground": darkTextOnPrimary ? g[950] : g[50],
        secondary: g[800],
        "secondary-foreground": g[50],
        muted: g[800],
        "muted-foreground": g[400],
        accent: accent[950],
        "accent-foreground": accent[100],
        destructive: RED[500],
        "destructive-foreground": RED[400],
        border: BORDER_DARK,
        input: INPUT_DARK,
        ring: accent[500],
        ...chartTokens(charts(accent, "dark")),
        sidebar: g[900],
        "sidebar-foreground": g[50],
        "sidebar-primary": accent[500],
        "sidebar-primary-foreground": darkTextOnPrimary ? g[950] : g[50],
        "sidebar-accent": g[800],
        "sidebar-accent-foreground": g[50],
        "sidebar-border": BORDER_DARK,
        "sidebar-ring": accent[500],
    };

    return { radius, light, dark };
}

function chartTokens(colors: string[]) {
    return {
        "chart-1": colors[0],
        "chart-2": colors[1],
        "chart-3": colors[2],
        "chart-4": colors[3],
        "chart-5": colors[4],
    };
}

/** A grey-only theme (no accent color), like the built-in one but on another grey. */
function monochrome(greyName: keyof typeof GREYS, radius = "0.625rem"): Omit<ThemeValue, "preset"> {
    const g = GREYS[greyName];
    const base = build(greyName, ACCENTS.blue, { radius });

    return {
        radius,
        light: {
            ...base.light,
            primary: g[900],
            "primary-foreground": g[50],
            accent: g[100],
            "accent-foreground": g[900],
            ring: g[400],
            "sidebar-primary": g[900],
            "sidebar-primary-foreground": g[50],
            "sidebar-accent": g[100],
            "sidebar-accent-foreground": g[900],
            "sidebar-ring": g[400],
        },
        dark: {
            ...base.dark,
            primary: g[50],
            "primary-foreground": g[900],
            accent: g[800],
            "accent-foreground": g[50],
            ring: g[500],
            "sidebar-primary": g[50],
            "sidebar-primary-foreground": g[900],
            "sidebar-ring": g[500],
        },
    };
}

export type Preset = {
    id: string;
    name: string;
    theme: ThemeValue;
};

const preset = (id: string, name: string, theme: Omit<ThemeValue, "preset">): Preset => ({
    id,
    name,
    theme: { preset: id, ...theme },
});

export const PRESETS: Preset[] = [
    { id: "default", name: "Default", theme: DEFAULT_THEME },
    preset("slate", "Slate", monochrome("slate")),
    preset("stone", "Stone", monochrome("stone", "0.5rem")),
    preset("ocean", "Ocean", build("slate", ACCENTS.blue)),
    preset("indigo-night", "Indigo Night", build("slate", ACCENTS.indigo, { radius: "0.75rem" })),
    preset("violet", "Violet", build("zinc", ACCENTS.violet)),
    preset("rose", "Rose", build("zinc", ACCENTS.rose, { radius: "1rem" })),
    preset("pink", "Pink", build("zinc", ACCENTS.pink, { radius: "1rem" })),
    preset("sunset", "Sunset", build("stone", ACCENTS.orange)),
    preset("amber", "Amber", build("stone", ACCENTS.amber, { darkTextOnPrimary: true })),
    preset("forest", "Forest", build("stone", ACCENTS.green, { radius: "0.5rem" })),
    preset("teal", "Teal", build("slate", ACCENTS.teal)),
    preset("sharp", "Sharp", monochrome("zinc", "0rem")),
];

export function findPreset(id: string | null | undefined): Preset | undefined {
    return PRESETS.find((entry) => entry.id === id);
}
