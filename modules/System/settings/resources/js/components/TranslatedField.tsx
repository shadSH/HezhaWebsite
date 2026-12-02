import type { TFunction } from "i18next";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { Translations } from "@/types/models/settings";

const LANGUAGES = [
    { code: "en", label: "English", dir: "ltr" },
    { code: "ku", label: "کوردی", dir: "rtl" },
    { code: "ar", label: "العربية", dir: "rtl" },
] as const;

interface Props {
    id: string;
    /** Field name, used for the error keys ("web_name.en"). */
    name: string;
    value: Translations;
    onChange: (value: Translations) => void;
    errors: Record<string, string | undefined>;
    t: TFunction;
    multiline?: boolean;
    rows?: number;
    maxLength?: number;
    /** English must be filled in (the other languages fall back to it). */
    englishRequired?: boolean;
}

/**
 * One text in every language: a tab per language with a marker showing
 * which languages are filled in, missing or have an error.
 */
export function TranslatedField({
    id,
    name,
    value,
    onChange,
    errors,
    t,
    multiline = false,
    rows = 3,
    maxLength,
    englishRequired = false,
}: Props) {
    const [active, setActive] = useState<string>("en");
    const language = LANGUAGES.find((entry) => entry.code === active) ?? LANGUAGES[0];
    const text = value[active] ?? "";
    const error = errors[`${name}.${active}`] ?? (active === "en" ? errors[name] : undefined);

    const inputProps = {
        id: `${id}-${active}`,
        dir: language.dir,
        value: text,
        maxLength,
        "aria-invalid": Boolean(error) || undefined,
        onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            onChange({ ...value, [active]: event.target.value }),
    };

    return (
        <div className="space-y-2">
            <div className="flex flex-wrap gap-1" role="tablist" aria-label={t("settings.page.languages", "Languages")}>
                {LANGUAGES.map((entry) => {
                    const filled = (value[entry.code] ?? "").trim() !== "";
                    const hasError = Boolean(errors[`${name}.${entry.code}`]);

                    return (
                        <button
                            key={entry.code}
                            type="button"
                            role="tab"
                            aria-selected={active === entry.code}
                            onClick={() => setActive(entry.code)}
                            className={cn(
                                "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                                active === entry.code
                                    ? "border-primary bg-primary/5 text-foreground"
                                    : "border-transparent text-muted-foreground hover:bg-accent",
                            )}
                        >
                            <span
                                className={cn(
                                    "size-1.5 rounded-full",
                                    hasError ? "bg-destructive" : filled ? "bg-emerald-500" : "bg-muted-foreground/40",
                                )}
                                aria-hidden
                            />
                            {entry.label}
                            {entry.code === "en" && englishRequired && <span className="text-destructive">*</span>}
                        </button>
                    );
                })}
            </div>

            {multiline ? (
                <Textarea {...inputProps} rows={rows} className="min-h-24" />
            ) : (
                <Input {...inputProps} />
            )}

            <div className="flex items-start justify-between gap-3 text-xs">
                <span className={error ? "text-destructive" : "text-muted-foreground"}>
                    {error ??
                        (active !== "en" && text.trim() === ""
                            ? t("settings.page.falls_back", "Empty: English is shown instead.")
                            : "")}
                </span>
                {maxLength && (
                    <span className="shrink-0 tabular-nums text-muted-foreground">
                        {text.length} / {maxLength}
                    </span>
                )}
            </div>
        </div>
    );
}
