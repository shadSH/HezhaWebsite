import type { TFunction } from "i18next";
import { Check, ChevronsUpDown, Clock, LocateFixed } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { TimezoneOption } from "@/types/models/settings";

interface Props {
    id: string;
    value: string;
    options: TimezoneOption[];
    onChange: (value: string) => void;
    error?: string;
    lang: string;
    t: TFunction;
}

function browserTimezone(): string | null {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone ?? null;
    } catch {
        return null;
    }
}

/**
 * Searchable time zone list ("Baghdad", "+03:00", "Europe"...) with a live
 * preview of the current time in the selected zone.
 */
export function TimezonePicker({ id, value, options, onChange, error, lang, t }: Props) {
    const [open, setOpen] = useState(false);
    const [now, setNow] = useState(() => new Date());
    const selected = options.find((option) => option.value === value);
    const detected = useMemo(() => {
        const zone = browserTimezone();
        return zone && zone !== value && options.some((option) => option.value === zone) ? zone : null;
    }, [options, value]);

    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 30_000);
        return () => window.clearInterval(timer);
    }, []);

    let preview = "";

    try {
        preview = new Intl.DateTimeFormat(lang, {
            timeZone: value,
            dateStyle: "full",
            timeStyle: "short",
        }).format(now);
    } catch {
        preview = "";
    }

    return (
        <div className="space-y-2">
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        id={id}
                        type="button"
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        aria-invalid={Boolean(error) || undefined}
                        className="w-full justify-between font-normal"
                    >
                        <span className="truncate" dir="ltr">
                            {selected?.label ?? value}
                        </span>
                        <ChevronsUpDown className="opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-72 p-0" align="start">
                    <Command>
                        <CommandInput
                            placeholder={t("settings.general.timezone_search", "Search a city, region or offset…")}
                        />
                        <CommandList className="max-h-72">
                            <CommandEmpty>{t("settings.general.timezone_none", "No time zone found.")}</CommandEmpty>
                            <CommandGroup>
                                {options.map((option) => (
                                    <CommandItem
                                        key={option.value}
                                        value={option.label}
                                        onSelect={() => {
                                            onChange(option.value);
                                            setOpen(false);
                                        }}
                                    >
                                        <Check
                                            className={cn("size-4", option.value === value ? "opacity-100" : "opacity-0")}
                                        />
                                        <span dir="ltr">{option.label}</span>
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
                {preview && (
                    <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-4" />
                        {t("settings.general.timezone_now", "Now there: {{time}}", { time: preview })}
                    </span>
                )}
                {detected && (
                    <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto p-0"
                        onClick={() => onChange(detected)}
                    >
                        <LocateFixed className="size-3.5" />
                        {t("settings.general.timezone_detect", "Use my time zone ({{zone}})", {
                            zone: detected,
                        })}
                    </Button>
                )}
            </div>
        </div>
    );
}
