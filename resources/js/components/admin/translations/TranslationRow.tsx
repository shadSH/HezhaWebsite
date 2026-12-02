import type { TFunction } from "i18next";
import { AlertTriangle, Check, Copy, CopyCheck, RotateCcw } from "lucide-react";
import { memo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
    contextOf,
    missingPlaceholders,
    sectionTitle,
    sectionOf,
    splitPlaceholders,
    statusOf,
    type LanguageStats,
    type TranslationEntry,
} from "./catalog";

interface Props {
    entry: TranslationEntry;
    value: string;
    edited: boolean;
    language: LanguageStats;
    isSourceLanguage: boolean;
    showKey: boolean;
    showSection: boolean;
    canEdit: boolean;
    t: TFunction;
    onChange: (key: string, value: string) => void;
    onReset: (key: string) => void;
}

function TranslationRowComponent({
    entry,
    value,
    edited,
    language,
    isSourceLanguage,
    showKey,
    showSection,
    canEdit,
    t,
    onChange,
    onReset,
}: Props) {
    const textarea = useRef<HTMLTextAreaElement>(null);
    const [copied, setCopied] = useState(false);

    const status = statusOf(entry, value, isSourceLanguage);
    const missingTokens = missingPlaceholders(entry.source, value);
    const context = [showSection ? sectionTitle(t, sectionOf(entry.key)) : null, contextOf(entry.key) || null]
        .filter(Boolean)
        .join(" › ");

    // Clicking a {{placeholder}} in the English text inserts it at the cursor.
    const insert = (token: string) => {
        if (!canEdit) {
            return;
        }

        const element = textarea.current;
        const start = element?.selectionStart ?? value.length;
        const end = element?.selectionEnd ?? value.length;

        onChange(entry.key, value.slice(0, start) + token + value.slice(end));

        requestAnimationFrame(() => {
            element?.focus();
            element?.setSelectionRange(start + token.length, start + token.length);
        });
    };

    const copyKey = async () => {
        try {
            await navigator.clipboard.writeText(entry.key);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // Clipboard not available (e.g. insecure context): nothing to do.
        }
    };

    return (
        <div
            className={cn(
                "group grid gap-3 border-b px-4 py-4 last:border-b-0 @2xl:grid-cols-2 @2xl:gap-6",
                edited && "bg-primary/[0.03]",
            )}
        >
            {/* What the text says in English, and where it is used. */}
            <div className="min-w-0 space-y-1.5">
                {context && (
                    <p className="text-xs font-medium text-muted-foreground">{context}</p>
                )}

                {entry.source ? (
                    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed" dir="ltr">
                        {splitPlaceholders(entry.source).map((part, index) =>
                            part.token ? (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => insert(part.text)}
                                    disabled={!canEdit}
                                    className="mx-0.5 rounded bg-primary/10 px-1 font-mono text-[0.8em] text-primary hover:bg-primary/20 disabled:hover:bg-primary/10"
                                    title={t(
                                        "translations.page.placeholder_hint",
                                        "Replaced automatically (for example with a number or a name). Keep it in the translation. Click to insert it.",
                                    )}
                                >
                                    {part.text}
                                </button>
                            ) : (
                                <span key={index}>{part.text}</span>
                            ),
                        )}
                    </p>
                ) : (
                    <p className="text-sm italic text-muted-foreground">
                        {t("translations.page.no_source", "There is no English text for this item yet.")}
                    </p>
                )}

                {showKey && (
                    <button
                        type="button"
                        onClick={copyKey}
                        className="inline-flex max-w-full items-center gap-1 rounded px-1 font-mono text-[11px] text-muted-foreground hover:bg-accent hover:text-foreground"
                        title={t("translations.page.copy_key", "Copy key")}
                        dir="ltr"
                    >
                        <span className="truncate">{entry.key}</span>
                        {copied ? <CopyCheck className="size-3 shrink-0" /> : <Copy className="size-3 shrink-0" />}
                    </button>
                )}
            </div>

            {/* The translation. */}
            <div className="min-w-0 space-y-1.5">
                <Textarea
                    ref={textarea}
                    value={value}
                    dir={language.dir}
                    rows={1}
                    readOnly={!canEdit}
                    onChange={(event) => onChange(entry.key, event.target.value)}
                    placeholder={
                        canEdit
                            ? t("translations.page.type_translation", "Type the {{language}} text…", {
                                  language: language.name,
                                  native: language.native,
                              })
                            : ""
                    }
                    aria-label={`${language.name}: ${entry.source || entry.key}`}
                    aria-invalid={missingTokens.length > 0 || undefined}
                    className={cn(
                        "min-h-9 resize-none py-1.5",
                        status === "missing" && !edited && "border-dashed",
                    )}
                />

                <div className="flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <StatusLabel status={status} edited={edited} t={t} />

                    {missingTokens.length > 0 && (
                        <span className="inline-flex items-center gap-1 text-destructive">
                            <AlertTriangle className="size-3.5" />
                            {t("translations.page.missing_placeholders", "Missing {{tokens}}", {
                                tokens: missingTokens.join(", "),
                            })}
                        </span>
                    )}

                    <span className="ms-auto flex items-center gap-1">
                        {canEdit && !isSourceLanguage && entry.source && value !== entry.source && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className={cn(
                                    "h-7 px-2 text-xs text-muted-foreground transition-opacity",
                                    // Only offered up front when the text is missing.
                                    status !== "missing" &&
                                        "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:opacity-100",
                                )}
                                onClick={() => onChange(entry.key, entry.source)}
                                title={t(
                                    "translations.page.use_english_hint",
                                    "For names and words that stay the same in every language.",
                                )}
                            >
                                <Copy className="size-3.5" />
                                {t("translations.page.use_english", "Use English text")}
                            </Button>
                        )}
                        {edited && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-xs text-muted-foreground"
                                onClick={() => onReset(entry.key)}
                            >
                                <RotateCcw className="size-3.5" />
                                {t("translations.page.undo", "Undo")}
                            </Button>
                        )}
                    </span>
                </div>
            </div>
        </div>
    );
}

function StatusLabel({ status, edited, t }: { status: string; edited: boolean; t: TFunction }) {
    if (edited) {
        return (
            <span className="inline-flex items-center gap-1.5 font-medium text-sky-600 dark:text-sky-400">
                <span className="size-1.5 rounded-full bg-current" />
                {t("translations.page.status_edited", "Not saved yet")}
            </span>
        );
    }

    if (status === "missing") {
        return (
            <span className="inline-flex items-center gap-1.5 font-medium text-destructive">
                <span className="size-1.5 rounded-full bg-current" />
                {t("translations.page.status_missing", "Missing")}
            </span>
        );
    }

    if (status === "same") {
        return (
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
                <span className="size-1.5 rounded-full bg-current" />
                {t("translations.page.status_same", "Same as English — check it")}
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            {t("translations.page.status_translated", "Translated")}
        </span>
    );
}

export const TranslationRow = memo(TranslationRowComponent);
