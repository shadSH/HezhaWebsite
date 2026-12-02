import type { TFunction } from "i18next";
import { Check, ChevronDown, ChevronsUpDown } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { hexToOklch, toHex } from "./color";
import { PRESETS, type Preset } from "./presets";
import { isThemeColor, type ThemeColors, type Token } from "./tokens";

/** Three dots that sum up a theme: primary, accent and background. */
export function Swatches({ colors, className }: { colors: ThemeColors; className?: string }) {
    return (
        <span className={cn("flex shrink-0 -space-x-1", className)} aria-hidden>
            {[colors.primary, colors["chart-2"], colors.background].map((color, index) => (
                <span
                    key={index}
                    className="size-3.5 rounded-full border border-black/10 dark:border-white/15"
                    style={{ background: color }}
                />
            ))}
        </span>
    );
}

export function PresetPicker({
    value,
    custom,
    mode,
    onSelect,
    t,
}: {
    /** Id of the preset the theme is based on. */
    value: string | null;
    /** The colors were changed after picking the preset. */
    custom: boolean;
    mode: "light" | "dark";
    onSelect: (preset: Preset) => void;
    t: TFunction;
}) {
    const [open, setOpen] = useState(false);
    const current = PRESETS.find((entry) => entry.id === value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="h-auto w-full justify-between py-2 font-normal"
                >
                    <span className="flex min-w-0 items-center gap-2.5">
                        {current && <Swatches colors={current.theme[mode]} />}
                        <span className="min-w-0 text-start">
                            <span className="block truncate font-medium">
                                {current?.name ?? t("settings.theme.custom", "Custom")}
                            </span>
                            {custom && (
                                <span className="block text-xs text-muted-foreground">
                                    {t("settings.theme.customised", "Customised")}
                                </span>
                            )}
                        </span>
                    </span>
                    <ChevronsUpDown className="opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-64 p-0" align="start">
                <Command>
                    <CommandInput placeholder={t("settings.theme.search", "Search themes…")} />
                    <CommandList className="max-h-80">
                        <CommandEmpty>{t("settings.theme.no_theme", "No theme found.")}</CommandEmpty>
                        <CommandGroup heading={t("settings.theme.presets", "{{count}} themes", { count: PRESETS.length })}>
                            {PRESETS.map((preset) => (
                                <CommandItem
                                    key={preset.id}
                                    value={preset.name}
                                    onSelect={() => {
                                        onSelect(preset);
                                        setOpen(false);
                                    }}
                                >
                                    <Swatches colors={preset.theme[mode]} />
                                    <span className="flex-1">{preset.name}</span>
                                    <Check className={cn("size-4", preset.id === value && !custom ? "opacity-100" : "opacity-0")} />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}

/**
 * One color: a swatch that opens the color picker, and the CSS value.
 */
export function ColorRow({
    token,
    label,
    value,
    onChange,
    t,
}: {
    token: Token;
    label: string;
    value: string;
    onChange: (value: string) => void;
    t: TFunction;
}) {
    const [draft, setDraft] = useState(value);
    const valid = isThemeColor(draft);

    // Follow outside changes (picking a preset, the color picker, reset).
    useEffect(() => setDraft(value), [value]);

    return (
        <div className="flex items-center gap-2.5">
            <label
                className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-md border border-border shadow-xs"
                style={{ background: isThemeColor(value) ? value : undefined }}
                title={t("settings.theme.pick", "Pick a color")}
            >
                <input
                    type="color"
                    className="absolute inset-0 size-full cursor-pointer opacity-0"
                    value={toHex(value)}
                    onChange={(event) => onChange(hexToOklch(event.target.value))}
                    aria-label={`${label}: ${t("settings.theme.pick", "Pick a color")}`}
                />
            </label>
            <div className="min-w-0 flex-1">
                <label htmlFor={`token-${token}`} className="block truncate text-xs font-medium">
                    {label}
                </label>
                <Input
                    id={`token-${token}`}
                    dir="ltr"
                    value={draft}
                    spellCheck={false}
                    onChange={(event) => {
                        setDraft(event.target.value);

                        if (isThemeColor(event.target.value)) {
                            onChange(event.target.value.trim());
                        }
                    }}
                    onBlur={() => !valid && setDraft(value)}
                    aria-invalid={!valid || undefined}
                    className="mt-1 h-7 px-2 font-mono text-xs"
                />
            </div>
        </div>
    );
}

/** A collapsible group of colors, showing its swatches when closed. */
export function ColorGroup({
    title,
    hint,
    colors,
    defaultOpen = false,
    children,
}: {
    title: string;
    hint: string;
    colors: string[];
    defaultOpen?: boolean;
    children: React.ReactNode;
}) {
    const [open, setOpen] = useState(defaultOpen);

    return (
        <div className="rounded-lg border border-border">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-start"
            >
                <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{title}</span>
                    {!open && <span className="block truncate text-xs text-muted-foreground">{hint}</span>}
                </span>
                <span className="flex -space-x-1" aria-hidden>
                    {colors.map((color, index) => (
                        <span
                            key={index}
                            className="size-4 rounded-full border border-black/10 dark:border-white/15"
                            style={{ background: color }}
                        />
                    ))}
                </span>
                <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
            </button>
            {open && (
                <div className="space-y-3 border-t border-border px-3 py-3">
                    <p className="text-xs text-muted-foreground">{hint}</p>
                    {children}
                </div>
            )}
        </div>
    );
}
