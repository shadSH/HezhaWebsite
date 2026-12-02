import { Moon, RotateCcw, Sun } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SettingsCard } from "../SettingsCard";
import { findPreset } from "../theme/presets";
import { ColorGroup, ColorRow, PresetPicker } from "../theme/ThemeControls";
import { ThemePreview } from "../theme/ThemePreview";
import { DEFAULT_THEME, GROUPS, type ThemeMode, type ThemeValue, type Token } from "../theme/tokens";
import { useSectionForm } from "../useSectionForm";
import type { SectionProps } from "./GeneralSection";

type ThemeForm = {
    /** null = the built-in theme of the stylesheet. */
    theme: ThemeValue | null;
};

const RADII = ["0rem", "0.25rem", "0.375rem", "0.5rem", "0.625rem", "0.75rem", "1rem", "1.25rem"];

export function ThemeSection({ settings, title, description, t, onDirtyChange }: SectionProps) {
    const { form, save, discard, errors } = useSectionForm<ThemeForm>(
        "theme",
        { theme: (settings.theme as ThemeValue | null) ?? null },
        { onDirtyChange },
    );

    // Edit (and preview) light or dark mode; start with the admin's current mode.
    const [mode, setMode] = useState<ThemeMode>(() =>
        typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light",
    );

    const theme = form.data.theme ?? DEFAULT_THEME;
    const colors = theme[mode];
    const preset = findPreset(theme.preset);

    // "Customised" when the colors no longer match the preset they started from.
    const custom = useMemo(
        () => !preset || JSON.stringify(preset.theme) !== JSON.stringify({ ...theme, preset: preset.id }),
        [preset, theme],
    );

    const setColor = (token: Token, value: string) =>
        form.setData("theme", { ...theme, [mode]: { ...theme[mode], [token]: value } });

    const errorList = Object.entries(errors)
        .filter(([key, message]) => key.startsWith("theme") && message)
        .map(([, message]) => message);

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
            <div className="grid gap-6 py-6 @4xl:grid-cols-[minmax(0,21rem)_minmax(0,1fr)]">
                {/* Controls */}
                <div className="order-2 space-y-4 @4xl:order-1">
                    <div className="space-y-1.5">
                        <p className="text-sm font-medium">{t("settings.theme.preset", "Theme")}</p>
                        <PresetPicker
                            value={theme.preset}
                            custom={form.data.theme !== null && custom}
                            mode={mode}
                            onSelect={(picked) => form.setData("theme", structuredClone(picked.theme))}
                            t={t}
                        />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <div className="inline-flex rounded-lg bg-muted p-1" role="tablist">
                            {(["light", "dark"] as const).map((entry) => (
                                <button
                                    key={entry}
                                    type="button"
                                    role="tab"
                                    aria-selected={mode === entry}
                                    onClick={() => setMode(entry)}
                                    className={cn(
                                        "inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-sm transition-colors",
                                        mode === entry ? "bg-background font-medium shadow-sm" : "text-muted-foreground",
                                    )}
                                >
                                    {entry === "light" ? <Sun className="size-4" /> : <Moon className="size-4" />}
                                    {entry === "light"
                                        ? t("settings.theme.light", "Light")
                                        : t("settings.theme.dark", "Dark")}
                                </button>
                            ))}
                        </div>

                        {form.data.theme !== null && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => form.setData("theme", null)}
                                title={t("settings.theme.reset_hint", "Go back to the colors the app ships with.")}
                            >
                                <RotateCcw />
                                {t("settings.theme.reset", "Built-in theme")}
                            </Button>
                        )}
                    </div>

                    <p className="text-xs text-muted-foreground">
                        {t(
                            "settings.theme.mode_hint",
                            "Light and dark mode have their own colors. Admins choose their mode under Appearance.",
                        )}
                    </p>

                    <div className="space-y-1.5">
                        <p className="text-sm font-medium">{t("settings.theme.radius", "Corner roundness")}</p>
                        <div className="flex flex-wrap gap-1.5">
                            {RADII.map((radius) => (
                                <button
                                    key={radius}
                                    type="button"
                                    onClick={() => form.setData("theme", { ...theme, radius })}
                                    aria-pressed={theme.radius === radius}
                                    className={cn(
                                        "flex h-9 w-11 items-center justify-center border text-xs transition-colors",
                                        theme.radius === radius
                                            ? "border-primary bg-primary/5 font-medium"
                                            : "border-border hover:bg-accent",
                                    )}
                                    style={{ borderRadius: radius }}
                                    title={radius}
                                >
                                    {parseFloat(radius)}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <p className="text-sm font-medium">{t("settings.theme.colors", "Colors")}</p>
                        {GROUPS.map((group, index) => (
                            <ColorGroup
                                key={`${group.id}-${mode}`}
                                title={t(`settings.theme.groups.${group.id}.title`, { defaultValue: group.title })}
                                hint={t(`settings.theme.groups.${group.id}.hint`, { defaultValue: group.hint })}
                                colors={group.tokens.map(({ token }) => colors[token])}
                                defaultOpen={index === 0}
                            >
                                {group.tokens.map(({ token, label }) => (
                                    <ColorRow
                                        key={token}
                                        token={token}
                                        label={t(`settings.theme.tokens.${token}`, { defaultValue: label })}
                                        value={colors[token]}
                                        onChange={(value) => setColor(token, value)}
                                        t={t}
                                    />
                                ))}
                            </ColorGroup>
                        ))}
                    </div>

                    {errorList.length > 0 && (
                        <div className="space-y-1 rounded-lg border border-destructive/40 p-3 text-sm text-destructive">
                            {errorList.map((message) => (
                                <p key={message}>{message}</p>
                            ))}
                        </div>
                    )}
                </div>

                {/* Preview */}
                <div className="order-1 space-y-2 @4xl:sticky @4xl:top-4 @4xl:order-2 @4xl:self-start">
                    <div className="flex items-center justify-between text-sm">
                        <p className="font-medium">{t("settings.theme.preview", "Preview")}</p>
                        <p className="text-xs text-muted-foreground">
                            {form.data.theme === null
                                ? t("settings.theme.using_builtin", "Using the built-in theme")
                                : t("settings.theme.preview_hint", "Changes show here before you save")}
                        </p>
                    </div>
                    <ThemePreview colors={colors} radius={theme.radius} mode={mode} t={t} />
                </div>
            </div>
        </SettingsCard>
    );
}
