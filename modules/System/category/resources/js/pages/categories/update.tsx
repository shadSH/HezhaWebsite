"use client";

import { Form, usePage } from "@inertiajs/react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import React from "react";
import { route } from "ziggy-js";
import { Category } from "@/types/models/category";
import SelectSearch from "@/components/selectSearch";
import { SharedData } from "@/types";
import { Label } from "@/components/ui/label";
import { TFunction } from "i18next";

interface Props {
    open: boolean;
    onClose: () => void;
    category: Category;
    t: TFunction;
    categories: { data: Category[] };
}

export default function Update({
    open,
    onClose,
    category,
    t,
    categories,
}: Props) {
    const { props } = usePage<SharedData>();
    const locale = props.lang;

    const parentOptions = categories.data.map((category: Category) => ({
        label: category.name[locale],
        value: category.id,
    }));

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("categories.edit_categories")}</DialogTitle>
                    <DialogDescription>
                        {t("categories.edit_category_description")}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    method="put"
                    action={route("system.categories.update", category.id)}
                    options={{ preserveScroll: true, preserveState: true }}
                    onSuccess={() => {
                        onClose();
                    }}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            {/* EN */}
                            <div>
                                <Label htmlFor="name_en">{t("categories.name_en")}</Label>
                                <Input
                                    id="name_en"
                                    name="name.en"
                                    placeholder={t("categories.placeholders.name_en")}
                                    defaultValue={category.name.en || ""}
                                />
                                {errors["name.en"] && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors["name.en"]}
                                    </p>
                                )}
                            </div>

                            {/* KU */}
                            <div>
                                <Label htmlFor="name_ku">{t("categories.name_ku")}</Label>
                                <Input
                                    id="name_ku"
                                    name="name.ku"
                                    placeholder={t("categories.placeholders.name_ku")}
                                    defaultValue={category.name.ku || ""}
                                />
                                {errors["name.ku"] && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors["name.ku"]}
                                    </p>
                                )}
                            </div>

                            {/* AR */}
                            <div>
                                <Label htmlFor="name_ar">{t("categories.name_ar")}</Label>
                                <Input
                                    id="name_ar"
                                    name="name.ar"
                                    placeholder={t("categories.placeholders.name_ar")}
                                    defaultValue={category.name.ar || ""}
                                />
                                {errors["name.ar"] && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors["name.ar"]}
                                    </p>
                                )}
                            </div>

                            {/* Parent category (custom select) */}
                            <div>
                                <SelectSearch
                                    name="parent_id"
                                    label={t("categories.select_parent_category")}
                                    items={parentOptions}
                                    value={category.parent?.id || null}
                                    onChange={(id: number | null) => {
                                        // Update the hidden input value
                                        const hiddenInput = document.querySelector('input[name="parent_id"]') as HTMLInputElement;
                                        if (hiddenInput) {
                                            hiddenInput.value = id?.toString() || "";
                                        }
                                    }}
                                />
                                {/* Mirror the picked value so <Form> actually posts it */}
                                <input
                                    type="hidden"
                                    name="parent_id"
                                    defaultValue={category.parent?.id || ""}
                                />
                                {errors.parent_id && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors.parent_id}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={onClose}>
                                    {t("common.cancel")}
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {t("common.save")}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
