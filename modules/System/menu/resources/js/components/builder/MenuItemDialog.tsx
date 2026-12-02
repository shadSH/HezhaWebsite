import type { TFunction } from "i18next";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { TreeItem } from "./tree";
import { isSafeMenuUrl } from "./urls";

const LANGUAGES = [
    { code: "en", label: "English" },
    { code: "ku", label: "کوردی" },
    { code: "ar", label: "العربية" },
] as const;

type Changes = Pick<TreeItem, "title" | "url" | "target" | "status">;

interface Props {
    item: TreeItem | null;
    t: TFunction;
    onClose: () => void;
    onSave: (changes: Changes) => void;
}

/**
 * Edit one menu item. Changes are kept in the builder until "Save menu".
 */
export function MenuItemDialog({ item, t, onClose, onSave }: Props) {
    const [form, setForm] = useState<Changes | null>(null);

    useEffect(() => {
        setForm(
            item
                ? {
                      title: { en: "", ar: "", ku: "", ...item.title },
                      url: item.url,
                      target: item.target,
                      status: item.status,
                  }
                : null,
        );
    }, [item]);

    if (!item || !form) {
        return null;
    }

    const urlEditable = item.type !== "category";
    const titleMissing = !form.title.en?.trim();
    const urlInvalid = urlEditable && !isSafeMenuUrl(form.url ?? "");

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        if (titleMissing || urlInvalid) {
            return;
        }

        onSave(form);
    };

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>
                        {t("menus.builder.edit_item", "Edit menu item")}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            "menus.builder.edit_item_description",
                            "Changes are applied when you save the menu.",
                        )}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-5">
                    <div className="space-y-3">
                        {LANGUAGES.map(({ code, label }) => (
                            <div key={code} className="space-y-1.5">
                                <Label htmlFor={`item-title-${code}`}>
                                    {t("menus.title", "Title")} ({label})
                                </Label>
                                <Input
                                    id={`item-title-${code}`}
                                    dir={code === "en" ? "ltr" : "rtl"}
                                    value={form.title[code] ?? ""}
                                    onChange={(event) =>
                                        setForm({
                                            ...form,
                                            title: {
                                                ...form.title,
                                                [code]: event.target.value,
                                            },
                                        })
                                    }
                                />
                            </div>
                        ))}
                        {titleMissing && (
                            <p className="text-sm text-destructive">
                                {t(
                                    "menus.builder.title_required",
                                    "The English title is required.",
                                )}
                            </p>
                        )}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="item-url">{t("menus.url", "URL")}</Label>
                        <Input
                            id="item-url"
                            dir="ltr"
                            value={form.url ?? ""}
                            disabled={!urlEditable}
                            onChange={(event) =>
                                setForm({ ...form, url: event.target.value })
                            }
                            placeholder="/about or https://example.com"
                        />
                        <p
                            className={
                                urlInvalid
                                    ? "text-sm text-destructive"
                                    : "text-xs text-muted-foreground"
                            }
                        >
                            {urlEditable
                                ? t(
                                      "menus.builder.url_hint",
                                      'Start with "/", "https://", "mailto:" or "tel:".',
                                  )
                                : t(
                                      "menus.builder.category_url_hint",
                                      "Category links always follow the category's current address.",
                                  )}
                        </p>
                    </div>

                    <div className="space-y-3 rounded-lg border p-3">
                        <SwitchRow
                            id="item-new-tab"
                            label={t("menus.builder.open_new_tab", "Open in a new tab")}
                            checked={form.target === "_blank"}
                            onChange={(checked) =>
                                setForm({
                                    ...form,
                                    target: checked ? "_blank" : "_self",
                                })
                            }
                        />
                        <SwitchRow
                            id="item-visible"
                            label={t("menus.builder.visible", "Show on the website")}
                            checked={form.status === "active"}
                            onChange={(checked) =>
                                setForm({
                                    ...form,
                                    status: checked ? "active" : "inactive",
                                })
                            }
                        />
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>
                            {t("common.cancel", "Cancel")}
                        </Button>
                        <Button type="submit" disabled={titleMissing || urlInvalid}>
                            {t("menus.builder.apply", "Apply")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

function SwitchRow({
    id,
    label,
    checked,
    onChange,
}: {
    id: string;
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}) {
    return (
        <div className="flex items-center justify-between gap-4">
            <Label htmlFor={id} className="font-normal">
                {label}
            </Label>
            <Switch id={id} checked={checked} onCheckedChange={onChange} />
        </div>
    );
}
