"use client";

import { Form } from "@inertiajs/react";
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
import { Label } from "@/components/ui/label";
import type { TFunction } from "i18next";

interface CreateProps {
    open: boolean;
    setOpen: (val: boolean) => void;
    t: TFunction;
}

export function Create({ open, setOpen, t }: CreateProps) {
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {t("permissions.add_new_permission")}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            "permissions.add_permission_description",
                            "Fill in the details to add a new permission.",
                        )}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    method="post"
                    action={route("system.permissions.store")}
                    options={{ preserveScroll: true, preserveState: true }}
                    onSuccess={() => {
                        setOpen(false);
                    }}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <Label htmlFor="name">
                                    {t("permissions.permission_name")}
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    placeholder={t(
                                        "permissions.placeholders.permission_name",
                                    )}
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setOpen(false)}
                                >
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
