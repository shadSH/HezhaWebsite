import { Head, router } from "@inertiajs/react";
import {
    CheckCircle2,
    DownloadCloud,
    Eye,
    Languages,
    Loader2,
    Save,
    Search,
    Undo2,
    X,
} from "lucide-react";
import {
    useCallback,
    useDeferredValue,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { route } from "ziggy-js";
import {
    humanize,
    sectionDescription,
    sectionOf,
    sectionTitle,
    statusOf,
    type LanguageStats,
    type NamespaceInfo,
    type StatusFilter,
    type TranslationEntry,
} from "@/components/admin/translations/catalog";
import { TranslationRow } from "@/components/admin/translations/TranslationRow";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useSystemTranslation } from "@/hooks/use-translation";
import i18next from "@/i18n";
import AppLayout from "@/layouts/app-layout";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 40;
const SHOW_KEYS_STORAGE = "translations.showKeys";

interface Props {
    namespaces: NamespaceInfo[];
    languages: LanguageStats[];
    /** The reference language (English). */
    sourceLanguage: string;
    selectedLanguage: string;
    selectedFile: string | null;
    entries: TranslationEntry[];
    canEdit: boolean;
}

export default function TranslationsIndex({
    namespaces,
    languages,
    sourceLanguage,
    selectedLanguage,
    selectedFile,
    entries,
    canEdit,
}: Props) {
    const { t } = useSystemTranslation();

    const [edits, setEdits] = useState<Record<string, string>>({});
    const [section, setSection] = useState("all");
    const [filter, setFilter] = useState<StatusFilter>("all");
    const [search, setSearch] = useState("");
    const query = useDeferredValue(search.trim().toLowerCase());
    const [visible, setVisible] = useState(PAGE_SIZE);
    const [saving, setSaving] = useState(false);
    const [importing, setImporting] = useState(false);
    const [showKeys, setShowKeys] = useState(() => {
        try {
            return localStorage.getItem(SHOW_KEYS_STORAGE) === "1";
        } catch {
            return false;
        }
    });

    const language = languages.find((entry) => entry.code === selectedLanguage);
    const isSourceLanguage = selectedLanguage === sourceLanguage;
    const sourceLanguageName =
        languages.find((entry) => entry.code === sourceLanguage)?.name ?? "English";

    // ---- values ---------------------------------------------------------

    const saved = useMemo(
        () => Object.fromEntries(entries.map((entry) => [entry.key, entry.value])),
        [entries],
    );

    const valueOf = useCallback(
        (entry: TranslationEntry) => edits[entry.key] ?? entry.value,
        [edits],
    );

    const changedKeys = useMemo(
        () => Object.keys(edits).filter((key) => edits[key] !== saved[key]),
        [edits, saved],
    );
    const dirty = changedKeys.length > 0;

    // Another language or area was opened: start clean.
    useEffect(() => {
        setEdits({});
        setVisible(PAGE_SIZE);
        setSection("all");
    }, [selectedLanguage, selectedFile]);

    useEffect(() => setVisible(PAGE_SIZE), [section, filter, query]);

    const onChange = useCallback(
        (key: string, value: string) => setEdits((current) => ({ ...current, [key]: value })),
        [],
    );

    const onReset = useCallback(
        (key: string) =>
            setEdits((current) => {
                const next = { ...current };
                delete next[key];
                return next;
            }),
        [],
    );

    // ---- sections, filters, search ------------------------------------

    const sections = useMemo(() => {
        const result = new Map<string, { total: number; missing: number }>();

        for (const entry of entries) {
            const id = sectionOf(entry.key);
            const stats = result.get(id) ?? { total: 0, missing: 0 };
            stats.total += 1;
            stats.missing += valueOf(entry).trim() === "" ? 1 : 0;
            result.set(id, stats);
        }

        return Array.from(result, ([id, stats]) => ({ id, ...stats }));
    }, [entries, valueOf]);

    const inSection = useMemo(
        () =>
            section === "all"
                ? entries
                : entries.filter((entry) => sectionOf(entry.key) === section),
        [entries, section],
    );

    const matchesSearch = useCallback(
        (entry: TranslationEntry) =>
            query === "" ||
            entry.source.toLowerCase().includes(query) ||
            valueOf(entry).toLowerCase().includes(query) ||
            entry.key.toLowerCase().includes(query) ||
            humanize(sectionOf(entry.key)).toLowerCase().includes(query),
        [query, valueOf],
    );

    const counts = useMemo(() => {
        const result = { all: 0, missing: 0, same: 0, edited: 0 };

        for (const entry of inSection) {
            if (!matchesSearch(entry)) {
                continue;
            }

            const value = valueOf(entry);
            const status = statusOf(entry, value, isSourceLanguage);

            result.all += 1;
            result.missing += status === "missing" ? 1 : 0;
            result.same += status === "same" ? 1 : 0;
            result.edited += value !== saved[entry.key] ? 1 : 0;
        }

        return result;
    }, [inSection, matchesSearch, valueOf, isSourceLanguage, saved]);

    const filtered = useMemo(
        () =>
            inSection.filter((entry) => {
                if (!matchesSearch(entry)) {
                    return false;
                }

                const value = valueOf(entry);

                // Rows being edited stay visible, so they don't vanish while typing.
                if ((filter === "missing" || filter === "same") && entry.key in edits) {
                    return true;
                }

                switch (filter) {
                    case "missing":
                        return statusOf(entry, value, isSourceLanguage) === "missing";
                    case "same":
                        return statusOf(entry, value, isSourceLanguage) === "same";
                    case "edited":
                        return value !== saved[entry.key];
                    default:
                        return true;
                }
            }),
        [inSection, matchesSearch, valueOf, filter, isSourceLanguage, saved, edits],
    );

    // ---- actions --------------------------------------------------------

    const savingRef = useRef(false);
    const dirtyRef = useRef(dirty);
    dirtyRef.current = dirty;

    const open = (next: { language?: string; file?: string | null }) => {
        router.get(
            route("system.translations.index"),
            {
                language: next.language ?? selectedLanguage,
                file: next.file ?? selectedFile ?? undefined,
            },
            { preserveScroll: true },
        );
    };

    const save = useCallback(() => {
        if (!dirtyRef.current || !selectedFile || savingRef.current) {
            return;
        }

        savingRef.current = true;

        router.post(
            route("system.translations.update"),
            {
                language: selectedLanguage,
                file: selectedFile,
                translations: Object.fromEntries(changedKeys.map((key) => [key, edits[key]])),
            },
            {
                preserveScroll: true,
                onStart: () => setSaving(true),
                onFinish: () => {
                    setSaving(false);
                    savingRef.current = false;
                },
                onSuccess: () => {
                    setEdits({});
                    // Show the new texts in the admin panel right away.
                    void i18next.reloadResources(selectedLanguage, selectedFile);
                },
            },
        );
    }, [changedKeys, edits, selectedFile, selectedLanguage]);

    const importFromFiles = () => {
        router.post(
            route("system.translations.sync"),
            {},
            {
                preserveScroll: true,
                onStart: () => setImporting(true),
                onFinish: () => setImporting(false),
            },
        );
    };

    const toggleKeys = (checked: boolean) => {
        setShowKeys(checked);

        try {
            localStorage.setItem(SHOW_KEYS_STORAGE, checked ? "1" : "0");
        } catch {
            // Storage blocked: the switch still works for this visit.
        }
    };

    // Ctrl/Cmd + S saves.
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
                event.preventDefault();
                save();
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [save]);

    // Ask before leaving with unsaved changes.
    useEffect(() => {
        const message = t(
            "translations.page.leave_warning",
            "You have unsaved translations. Leave without saving?",
        );

        const removeListener = router.on("before", (event) => {
            const method = event.detail.visit.method;

            if (dirtyRef.current && !savingRef.current && method === "get" && !window.confirm(message)) {
                event.preventDefault();
            }
        });

        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            if (dirtyRef.current) {
                event.preventDefault();
            }
        };

        window.addEventListener("beforeunload", onBeforeUnload);

        return () => {
            removeListener();
            window.removeEventListener("beforeunload", onBeforeUnload);
        };
    }, [t]);

    // ---- view -----------------------------------------------------------

    const title = t("navigation.translations", "Translations");
    const filters: { id: StatusFilter; label: string; count: number; hidden?: boolean }[] = [
        { id: "all", label: t("translations.page.filter_all", "All"), count: counts.all },
        { id: "missing", label: t("translations.page.filter_missing", "Missing"), count: counts.missing },
        {
            id: "same",
            label: t("translations.page.filter_same", "Same as English"),
            count: counts.same,
            hidden: isSourceLanguage,
        },
        { id: "edited", label: t("translations.page.filter_edited", "Not saved"), count: counts.edited },
    ];

    return (
        <AppLayout breadcrumbs={[{ title, href: route("system.translations.index") }]}>
            <Head title={title} />

            <div className="flex flex-1 flex-col gap-5 p-4">
                {/* Header */}
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="max-w-2xl space-y-1">
                        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                        <p className="text-muted-foreground">
                            {t(
                                "translations.page.description",
                                "Translate every text of the admin panel and website. Pick a language, then write the translation next to each English text.",
                            )}
                        </p>
                    </div>

                    {canEdit && (
                        <div className="flex flex-wrap items-center gap-2">
                            <Button
                                variant="outline"
                                onClick={importFromFiles}
                                disabled={importing}
                                title={t(
                                    "translations.page.import_hint",
                                    "Adds new texts from the language files. Translations you already made are kept.",
                                )}
                            >
                                {importing ? <Loader2 className="animate-spin" /> : <DownloadCloud />}
                                {t("translations.page.import", "Import new texts")}
                            </Button>
                            <Button onClick={save} disabled={!dirty || saving}>
                                {saving ? <Loader2 className="animate-spin" /> : <Save />}
                                {dirty
                                    ? t("translations.page.save_count", "Save {{count}} change(s)", {
                                          count: changedKeys.length,
                                      })
                                    : t("translations.page.save", "Save changes")}
                            </Button>
                        </div>
                    )}
                </div>

                {!canEdit && (
                    <Alert>
                        <Eye className="size-4" />
                        <AlertDescription>
                            {t(
                                "translations.page.read_only",
                                "You can view translations but not change them.",
                            )}
                        </AlertDescription>
                    </Alert>
                )}

                {namespaces.length === 0 || !language ? (
                    <Card className="flex flex-col items-center gap-3 px-6 py-16 text-center">
                        <Languages className="size-10 text-muted-foreground" />
                        <p className="text-lg font-medium">
                            {t("translations.page.empty_title", "No texts to translate yet")}
                        </p>
                        <p className="max-w-md text-sm text-muted-foreground">
                            {t(
                                "translations.page.empty_description",
                                "Import the texts from the language files to start translating.",
                            )}
                        </p>
                        {canEdit && (
                            <Button onClick={importFromFiles} disabled={importing}>
                                {importing ? <Loader2 className="animate-spin" /> : <DownloadCloud />}
                                {t("translations.page.import", "Import new texts")}
                            </Button>
                        )}
                    </Card>
                ) : (
                    <>
                        {/* Area: admin panel / website */}
                        {namespaces.length > 1 && (
                            <div className="inline-flex w-fit flex-wrap gap-1 rounded-lg bg-muted p-1">
                                {namespaces.map((namespace) => (
                                    <button
                                        key={namespace.name}
                                        type="button"
                                        onClick={() => open({ file: namespace.name })}
                                        className={cn(
                                            "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                                            namespace.name === selectedFile
                                                ? "bg-background shadow-sm"
                                                : "text-muted-foreground hover:text-foreground",
                                        )}
                                    >
                                        {t(`translations.areas.${namespace.name}`, {
                                            defaultValue: namespace.label,
                                        })}
                                        <span className="ms-2 text-xs text-muted-foreground">{namespace.total}</span>
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Languages with progress */}
                        <div className="grid gap-3 sm:grid-cols-3">
                            {languages.map((entry) => (
                                <LanguageCard
                                    key={entry.code}
                                    language={entry}
                                    selected={entry.code === selectedLanguage}
                                    isSource={entry.code === sourceLanguage}
                                    onSelect={() => open({ language: entry.code })}
                                    t={t}
                                />
                            ))}
                        </div>

                        <div className="grid items-start gap-4 xl:grid-cols-[14rem_minmax(0,1fr)]">
                            {/* Sections */}
                            <nav
                                aria-label={t("translations.page.sections", "Sections")}
                                className="flex gap-1 overflow-x-auto rounded-xl border bg-card p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:sticky xl:top-4 xl:flex-col xl:overflow-visible"
                            >
                                <SectionButton
                                    label={t("translations.page.all_sections", "All texts")}
                                    total={entries.length}
                                    missing={sections.reduce((sum, item) => sum + item.missing, 0)}
                                    active={section === "all"}
                                    onClick={() => setSection("all")}
                                />
                                {sections.map((item) => (
                                    <SectionButton
                                        key={item.id}
                                        label={sectionTitle(t, item.id)}
                                        total={item.total}
                                        missing={item.missing}
                                        active={section === item.id}
                                        onClick={() => setSection(item.id)}
                                    />
                                ))}
                            </nav>

                            {/* Editor */}
                            <Card className="@container gap-0 overflow-hidden py-0">
                                <div className="space-y-3 border-b p-4">
                                    {section !== "all" && (
                                        <div>
                                            <h2 className="font-semibold">{sectionTitle(t, section)}</h2>
                                            {sectionDescription(t, section) && (
                                                <p className="text-sm text-muted-foreground">
                                                    {sectionDescription(t, section)}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex flex-wrap items-center gap-3">
                                        <div className="relative min-w-56 flex-1">
                                            <Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                            <Input
                                                value={search}
                                                onChange={(event) => setSearch(event.target.value)}
                                                placeholder={t(
                                                    "translations.page.search",
                                                    "Search in English or in the translation…",
                                                )}
                                                className="ps-8 pe-8"
                                            />
                                            {search && (
                                                <button
                                                    type="button"
                                                    onClick={() => setSearch("")}
                                                    className="absolute end-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                    aria-label={t("translations.page.clear_search", "Clear search")}
                                                >
                                                    <X className="size-4" />
                                                </button>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <Switch id="show-keys" checked={showKeys} onCheckedChange={toggleKeys} />
                                            <Label htmlFor="show-keys" className="text-sm font-normal text-muted-foreground">
                                                {t("translations.page.show_keys", "Show technical keys")}
                                            </Label>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-1.5" role="tablist">
                                        {filters
                                            .filter((item) => !item.hidden)
                                            .map((item) => (
                                                <button
                                                    key={item.id}
                                                    type="button"
                                                    role="tab"
                                                    aria-selected={filter === item.id}
                                                    onClick={() => setFilter(item.id)}
                                                    className={cn(
                                                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors",
                                                        filter === item.id
                                                            ? "border-primary bg-primary text-primary-foreground"
                                                            : "hover:bg-accent",
                                                    )}
                                                >
                                                    {item.label}
                                                    <span
                                                        className={cn(
                                                            "rounded-full px-1.5 text-xs tabular-nums",
                                                            filter === item.id
                                                                ? "bg-primary-foreground/20"
                                                                : "bg-muted text-muted-foreground",
                                                        )}
                                                    >
                                                        {item.count}
                                                    </span>
                                                </button>
                                            ))}
                                    </div>
                                </div>

                                {/* Column headings */}
                                <div className="hidden grid-cols-2 gap-6 border-b bg-muted/40 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground @2xl:grid">
                                    <span>
                                        {isSourceLanguage
                                            ? t("translations.page.original_text", "Original text")
                                            : sourceLanguageName}
                                    </span>
                                    <span>
                                        {language.native}
                                        {language.native !== language.name && ` · ${language.name}`}
                                    </span>
                                </div>

                                {filtered.length === 0 ? (
                                    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
                                        <CheckCircle2 className="size-8 text-muted-foreground" />
                                        <p className="font-medium">
                                            {filter === "missing" && query === ""
                                                ? t("translations.page.nothing_missing", "Everything here is translated.")
                                                : t("translations.page.no_results", "No texts match your search or filter.")}
                                        </p>
                                    </div>
                                ) : (
                                    <div>
                                        {filtered.slice(0, visible).map((entry) => (
                                            <TranslationRow
                                                key={entry.key}
                                                entry={entry}
                                                value={valueOf(entry)}
                                                edited={valueOf(entry) !== saved[entry.key]}
                                                language={language}
                                                isSourceLanguage={isSourceLanguage}
                                                showKey={showKeys}
                                                showSection={section === "all"}
                                                canEdit={canEdit}
                                                t={t}
                                                onChange={onChange}
                                                onReset={onReset}
                                            />
                                        ))}
                                    </div>
                                )}

                                {filtered.length > 0 && (
                                    <div className="flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 text-sm text-muted-foreground">
                                        <span>
                                            {t("translations.page.showing", "Showing {{shown}} of {{total}}", {
                                                shown: Math.min(visible, filtered.length),
                                                total: filtered.length,
                                            })}
                                        </span>
                                        {visible < filtered.length && (
                                            <Button variant="outline" size="sm" onClick={() => setVisible(visible + PAGE_SIZE)}>
                                                {t("translations.page.show_more", "Show more")}
                                            </Button>
                                        )}
                                    </div>
                                )}
                            </Card>
                        </div>
                    </>
                )}

                {/* Save bar */}
                {canEdit && dirty && (
                    <div className="sticky bottom-4 z-20 mx-auto flex w-full max-w-xl items-center justify-between gap-3 rounded-xl border bg-background/95 px-4 py-3 shadow-lg backdrop-blur">
                        <span className="text-sm font-medium">
                            {t("translations.page.unsaved", "{{count}} unsaved change(s)", {
                                count: changedKeys.length,
                            })}
                        </span>
                        <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" onClick={() => setEdits({})} disabled={saving}>
                                <Undo2 />
                                {t("translations.page.discard", "Discard")}
                            </Button>
                            <Button size="sm" onClick={save} disabled={saving}>
                                {saving ? <Loader2 className="animate-spin" /> : <Save />}
                                {t("translations.page.save", "Save changes")}
                                <kbd className="ms-1 hidden rounded bg-primary-foreground/20 px-1 text-[10px] sm:inline">
                                    Ctrl S
                                </kbd>
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}

function LanguageCard({
    language,
    selected,
    isSource,
    onSelect,
    t,
}: {
    language: LanguageStats;
    selected: boolean;
    isSource: boolean;
    onSelect: () => void;
    t: ReturnType<typeof useSystemTranslation>["t"];
}) {
    const percent = language.total > 0 ? Math.floor((language.translated / language.total) * 100) : 0;

    return (
        <button
            type="button"
            onClick={onSelect}
            aria-pressed={selected}
            className={cn(
                "rounded-xl border bg-card p-3.5 text-start transition-colors hover:border-primary/50",
                selected && "border-primary ring-2 ring-primary/20",
            )}
        >
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="truncate font-semibold" dir={language.dir}>
                        {language.native}
                    </p>
                    <p className="text-xs text-muted-foreground">
                        {language.name}
                        {isSource && ` · ${t("translations.page.reference", "Reference")}`}
                    </p>
                </div>
                <span className="text-2xl font-bold tabular-nums">{percent}%</span>
            </div>

            <div
                className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
            >
                <div
                    className={cn("h-full rounded-full", percent === 100 ? "bg-emerald-500" : "bg-primary")}
                    style={{ width: `${percent}%` }}
                />
            </div>

            <p className="mt-2 text-xs text-muted-foreground">
                {language.missing > 0
                    ? t("translations.page.missing_count", "{{count}} missing", { count: language.missing })
                    : t("translations.page.complete", "Complete")}
                {language.same_as_source > 0 &&
                    ` · ${t("translations.page.same_count", "{{count}} same as English", {
                        count: language.same_as_source,
                    })}`}
            </p>
        </button>
    );
}

function SectionButton({
    label,
    total,
    missing,
    active,
    onClick,
}: {
    label: string;
    total: number;
    missing: number;
    active: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-current={active ? "true" : undefined}
            className={cn(
                "flex shrink-0 items-center justify-between gap-3 rounded-lg px-3 py-2 text-start text-sm transition-colors xl:w-full",
                active ? "bg-accent font-medium" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
            )}
        >
            <span className="truncate">{label}</span>
            {missing > 0 ? (
                <span className="rounded-full bg-destructive/10 px-1.5 text-xs font-medium tabular-nums text-destructive">
                    {missing}
                </span>
            ) : (
                <span className="text-xs tabular-nums text-muted-foreground">{total}</span>
            )}
        </button>
    );
}
