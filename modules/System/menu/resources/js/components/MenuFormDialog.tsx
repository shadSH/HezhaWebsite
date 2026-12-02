import { useForm } from "@inertiajs/react";
import type { TFunction } from "i18next";
import React, { useEffect } from "react";
import { route } from "ziggy-js";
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { MenuFormData } from "@/types/formData/menuFormData";
import type {
    Menu,
    MenuLocation,
    MenuLocationOption,
} from "@/types/models/menu";
import { locationLabel } from "./menu-location";

const LANGUAGES = [
    { code: "en", label: "EN" },
    { code: "ku", label: "KU" },
    { code: "ar", label: "AR" },
] as const;

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    /** The menu to edit; omit to create a new one. */
    menu?: Menu | null;
    locations: MenuLocationOption[];
    t: TFunction;
}

function initialData(menu?: Menu | null): MenuFormData {
    return {
        name: {
            en: menu?.name.en ?? "",
            ar: menu?.name.ar ?? "",
            ku: menu?.name.ku ?? "",
        },
        location: menu?.location ?? "",
    };
}

/**
 * Create / edit a menu: its name in each language and where it is shown.
 */
export function MenuFormDialog({
    open,
    onOpenChange,
    menu,
    locations,
    t,
}: Props) {
    const isEdit = Boolean(menu);
    const form = useForm<MenuFormData>(initialData(menu));
    const errors = form.errors as Record<string, string | undefined>;

    // Start from the selected menu every time the dialog opens.
    useEffect(() => {
        if (open) {
            form.setData(initialData(menu));
            form.clearErrors();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, menu?.id]);

    const submit = (event: React.FormEvent) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: () => onOpenChange(false),
        };

        if (menu) {
            form.put(route("system.menus.update", menu.id), options);
        } else {
            form.post(route("system.menus.store"), options);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {isEdit
                            ? t("menus.edit_menu", "Edit Menu")
                            : t("menus.add_new_menu", "Add New Menu")}
                    </DialogTitle>
                    <DialogDescription>
                        {isEdit
                            ? t(
                                  "menus.edit_menu_description",
                                  "Update the menu details below.",
                              )
                            : t(
                                  "menus.add_menu_description",
                                  "Fill in the details to add a new menu.",
                              )}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="menu-location">
                            {t("menus.location", "Location")}
                        </Label>
                        <Select
                            value={form.data.location}
                            onValueChange={(value) =>
                                form.setData("location", value as MenuLocation)
                            }
                        >
                            <SelectTrigger id="menu-location" className="w-full">
                                <SelectValue
                                    placeholder={t(
                                        "menus.location_placeholder",
                                        "Where should this menu appear?",
                                    )}
                                />
                            </SelectTrigger>
                            <SelectContent>
                                {locations.map((location) => (
                                    <SelectItem
                                        key={location.value}
                                        value={location.value}
                                    >
                                        {locationLabel(t, location.value, locations)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.location && (
                            <p className="text-sm text-destructive">
                                {errors.location}
                            </p>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label>{t("menus.name", "Name")}</Label>
                        <Tabs defaultValue="en" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                                {LANGUAGES.map(({ code, label }) => (
                                    <TabsTrigger key={code} value={code}>
                                        {label}
                                        {errors[`name.${code}`] && (
                                            <span className="ms-1.5 size-1.5 rounded-full bg-destructive" />
                                        )}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                            {LANGUAGES.map(({ code }) => (
                                <TabsContent
                                    key={code}
                                    value={code}
                                    className="space-y-1.5"
                                >
                                    <Input
                                        id={`menu-name-${code}`}
                                        dir={code === "en" ? "ltr" : "rtl"}
                                        value={form.data.name[code]}
                                        onChange={(event) =>
                                            form.setData("name", {
                                                ...form.data.name,
                                                [code]: event.target.value,
                                            })
                                        }
                                        placeholder={t(
                                            `menus.placeholders.name_${code}`,
                                            "Menu name",
                                        )}
                                    />
                                    {errors[`name.${code}`] && (
                                        <p className="text-sm text-destructive">
                                            {errors[`name.${code}`]}
                                        </p>
                                    )}
                                </TabsContent>
                            ))}
                        </Tabs>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            {t("common.cancel", "Cancel")}
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            {t("common.save", "Save")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
