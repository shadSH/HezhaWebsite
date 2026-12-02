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
import React, { useState } from "react";
import { route } from "ziggy-js";
import { Label } from "@/components/ui/label";
import SelectSearch from "@/components/selectSearch";
import { Category } from "@/types/models/category";
import { SharedData } from "@/types";
import { TFunction } from "i18next";

interface CreateProps {
    open: boolean;
    setOpen: (val: boolean) => void;
    t: TFunction;
    categories: { data: Category[] };
}

export function Create({ open, setOpen, t, categories }: CreateProps) {
    const { props } = usePage<SharedData>();
    const locale = props.lang;

    // local UI state for the custom SelectSearch (to mirror into a hidden input)
    const [parentId, setParentId] = useState<number | null>(null);

    const parentOptions = categories.data.map((category: Category) => ({
        label: category.name[locale],
        value: category.id,
    }));

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("categories.add_new_category")}</DialogTitle>
                    <DialogDescription>{t("categories.add_category_description")}</DialogDescription>
                </DialogHeader>

                <Form
                    method="post"
                    action={route("system.categories.store")}
                    options={{ preserveScroll: true, preserveState: true }}
                    // If you ever need to coerce/shape payload before send:
                    // transform={(data) => ({ ...data, parent_id: parentId })}
                    onSuccess={() => {
                        setParentId(null);
                        setOpen(false);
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
                                    name="parent_id" // for your component's internal labeling
                                    label={t("categories.select_parent_category")}
                                    items={parentOptions}
                                    value={parentId}
                                    onChange={(id: number | null) => setParentId(id)}
                                />
                                {/* Mirror the picked value so <Form> actually posts it */}
                                <input
                                    type="hidden"
                                    name="parent_id"
                                    value={parentId ?? ""}
                                />
                                {errors.parent_id && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors.parent_id}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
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
