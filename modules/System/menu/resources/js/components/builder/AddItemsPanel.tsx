import type { TFunction } from "i18next";
import { FileText, FolderTree, Link2, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Category } from "@/types/models/category";
import { newItemId, type TreeItem } from "./tree";
import { isSafeMenuUrl } from "./urls";

type Titles = { en: string; ar: string; ku: string };

/** Links to website pages that can be added in one click. */
const PRESET_PAGES: { key: string; title: Titles; url: string }[] = [
    { key: "home", title: { en: "Home", ar: "الرئيسية", ku: "سەرەکی" }, url: "/" },
    { key: "application", title: { en: "Application", ar: "الطلب", ku: "داواکاری" }, url: "/application" },
    { key: "about", title: { en: "About Us", ar: "من نحن", ku: "دەربارەمان" }, url: "/about" },
    { key: "contact", title: { en: "Contact Us", ar: "اتصل بنا", ku: "پەیوەندی" }, url: "/contact" },
    { key: "team-executive", title: { en: "Executive Team", ar: "الفريق التنفيذي", ku: "تیمی جێبەجێکار" }, url: "/team/executive" },
    { key: "team-scientific", title: { en: "Scientific Team", ar: "الفريق العلمي", ku: "تیمی زانستی" }, url: "/team/scientific" },
    { key: "team-advisors", title: { en: "Advisory Team", ar: "فريق المستشارين", ku: "تیمی ڕاوێژکار" }, url: "/team/advisors" },
    { key: "gallery", title: { en: "Gallery", ar: "المعرض", ku: "گالەری" }, url: "/gallery" },
];

const LANGUAGES = [
    { code: "en", label: "EN" },
    { code: "ku", label: "KU" },
    { code: "ar", label: "AR" },
] as const;

interface Props {
    menuId: number;
    categories: Category[];
    lang: string;
    t: TFunction;
    onAdd: (items: TreeItem[]) => void;
}

export function AddItemsPanel({ menuId, categories, lang, t, onAdd }: Props) {
    const makeItem = (
        type: TreeItem["type"],
        title: Titles,
        url: string,
        options: Partial<Pick<TreeItem, "reference_id" | "target">> = {},
    ): TreeItem => ({
        id: newItemId(),
        menu_id: menuId,
        parent_id: null,
        title,
        url,
        type,
        reference_id: options.reference_id ?? null,
        icon: null,
        target: options.target ?? "_self",
        order: 0,
        status: "active",
        children: [],
    });

    return (
        <Card className="gap-0 py-0">
            <CardHeader className="border-b py-4">
                <CardTitle className="text-base">
                    {t("menus.builder.add_items", "Add items")}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
                <Tabs defaultValue="custom">
                    <TabsList className="mb-4 grid w-full grid-cols-3">
                        <TabsTrigger value="custom" className="gap-1.5 px-1">
                            <Link2 className="size-3.5" />
                            {t("menus.builder.tab_link", "Link")}
                        </TabsTrigger>
                        <TabsTrigger value="categories" className="gap-1.5 px-1">
                            <FolderTree className="size-3.5" />
                            {t("menus.builder.tab_categories", "Categories")}
                        </TabsTrigger>
                        <TabsTrigger value="pages" className="gap-1.5 px-1">
                            <FileText className="size-3.5" />
                            {t("menus.builder.tab_pages", "Pages")}
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="custom">
                        <CustomLinkForm
                            t={t}
                            onAdd={(title, url, target) =>
                                onAdd([makeItem("custom", title, url, { target })])
                            }
                        />
                    </TabsContent>

                    <TabsContent value="categories">
                        <Checklist
                            t={t}
                            searchable
                            options={categories.map((category) => ({
                                key: String(category.id),
                                label: category.name[lang] || category.name.en,
                                hint: category.parent
                                    ? category.parent.name[lang] || category.parent.name.en
                                    : undefined,
                            }))}
                            emptyText={t("menus.builder.no_categories", "No categories yet.")}
                            onAdd={(keys) =>
                                onAdd(
                                    categories
                                        .filter((category) => keys.includes(String(category.id)))
                                        .map((category) =>
                                            makeItem(
                                                "category",
                                                {
                                                    en: category.name.en ?? "",
                                                    ar: category.name.ar ?? "",
                                                    ku: category.name.ku ?? "",
                                                },
                                                `/categories/${category.slug}`,
                                                { reference_id: category.id },
                                            ),
                                        ),
                                )
                            }
                        />
                    </TabsContent>

                    <TabsContent value="pages">
                        <Checklist
                            t={t}
                            options={PRESET_PAGES.map((page) => ({
                                key: page.key,
                                label: page.title[lang as keyof Titles] || page.title.en,
                                hint: page.url,
                            }))}
                            emptyText=""
                            onAdd={(keys) =>
                                onAdd(
                                    PRESET_PAGES.filter((page) => keys.includes(page.key)).map(
                                        (page) => makeItem("page", { ...page.title }, page.url),
                                    ),
                                )
                            }
                        />
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
    );
}

function CustomLinkForm({
    t,
    onAdd,
}: {
    t: TFunction;
    onAdd: (title: Titles, url: string, target: TreeItem["target"]) => void;
}) {
    const empty: Titles = { en: "", ar: "", ku: "" };
    const [title, setTitle] = useState<Titles>(empty);
    const [url, setUrl] = useState("");
    const [newTab, setNewTab] = useState(false);

    const urlInvalid = url.trim() !== "" && !isSafeMenuUrl(url);
    const canAdd = title.en.trim() !== "" && url.trim() !== "" && !urlInvalid;

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        if (!canAdd) {
            return;
        }

        onAdd(title, url.trim(), newTab ? "_blank" : "_self");
        setTitle(empty);
        setUrl("");
        setNewTab(false);
    };

    return (
        <form onSubmit={submit} className="space-y-3">
            <div className="space-y-1.5">
                <Label htmlFor="link-url">{t("menus.url", "URL")}</Label>
                <Input
                    id="link-url"
                    dir="ltr"
                    value={url}
                    onChange={(event) => setUrl(event.target.value)}
                    placeholder="https://example.com"
                />
                {urlInvalid && (
                    <p className="text-xs text-destructive">
                        {t(
                            "menus.builder.url_hint",
                            'Start with "/", "https://", "mailto:" or "tel:".',
                        )}
                    </p>
                )}
            </div>

            {LANGUAGES.map(({ code, label }) => (
                <div key={code} className="space-y-1.5">
                    <Label htmlFor={`link-title-${code}`}>
                        {t("menus.title", "Title")} ({label})
                    </Label>
                    <Input
                        id={`link-title-${code}`}
                        dir={code === "en" ? "ltr" : "rtl"}
                        value={title[code]}
                        onChange={(event) =>
                            setTitle({ ...title, [code]: event.target.value })
                        }
                    />
                </div>
            ))}

            <div className="flex items-center justify-between gap-3">
                <Label htmlFor="link-new-tab" className="font-normal">
                    {t("menus.builder.open_new_tab", "Open in a new tab")}
                </Label>
                <Switch id="link-new-tab" checked={newTab} onCheckedChange={setNewTab} />
            </div>

            <Button type="submit" className="w-full" disabled={!canAdd}>
                <Plus className="size-4" />
                {t("menus.builder.add_to_menu", "Add to menu")}
            </Button>
        </form>
    );
}

type Option = { key: string; label: string; hint?: string };

function Checklist({
    t,
    options,
    emptyText,
    searchable = false,
    onAdd,
}: {
    t: TFunction;
    options: Option[];
    emptyText: string;
    searchable?: boolean;
    onAdd: (keys: string[]) => void;
}) {
    const [query, setQuery] = useState("");
    const [selected, setSelected] = useState<string[]>([]);

    const visible = useMemo(() => {
        const term = query.trim().toLowerCase();

        return term
            ? options.filter((option) => option.label.toLowerCase().includes(term))
            : options;
    }, [options, query]);

    const toggle = (key: string, checked: boolean) =>
        setSelected((current) =>
            checked ? [...current, key] : current.filter((value) => value !== key),
        );

    return (
        <div className="space-y-3">
            {searchable && (
                <div className="relative">
                    <Search className="pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={t("menus.builder.search", "Search...")}
                        className="ps-8"
                    />
                </div>
            )}

            <div className="max-h-72 space-y-0.5 overflow-y-auto rounded-md border p-1">
                {visible.length === 0 ? (
                    <p className="p-3 text-center text-sm text-muted-foreground">
                        {query ? t("menus.builder.no_results", "Nothing found.") : emptyText}
                    </p>
                ) : (
                    visible.map((option) => {
                        const id = `option-${option.key}`;

                        return (
                            <label
                                key={option.key}
                                htmlFor={id}
                                className="flex cursor-pointer items-center gap-2.5 rounded px-2 py-1.5 hover:bg-accent"
                            >
                                <Checkbox
                                    id={id}
                                    checked={selected.includes(option.key)}
                                    onCheckedChange={(checked) => toggle(option.key, checked === true)}
                                />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm">{option.label}</span>
                                    {option.hint && (
                                        <span className="block truncate text-xs text-muted-foreground" dir="auto">
                                            {option.hint}
                                        </span>
                                    )}
                                </span>
                            </label>
                        );
                    })
                )}
            </div>

            <Button
                type="button"
                variant="secondary"
                className="w-full"
                disabled={selected.length === 0}
                onClick={() => {
                    onAdd(selected);
                    setSelected([]);
                }}
            >
                <Plus className="size-4" />
                {selected.length > 0
                    ? t("menus.builder.add_selected_count", "Add selected ({{count}})", {
                          count: selected.length,
                      })
                    : t("menus.builder.add_selected", "Add selected")}
            </Button>
        </div>
    );
}
