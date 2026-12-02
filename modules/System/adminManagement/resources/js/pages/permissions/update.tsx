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
import { Permission } from "@/types/models/permission";
import type { TFunction } from "i18next";

interface Props {
    open: boolean;
    onClose: () => void;
    permission: Permission;
    t: TFunction;
}

export default function Update({ open, onClose, permission, t }: Props) {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {t("permissions.edit_permission")}
                    </DialogTitle>
                    <DialogDescription>
                        {t(
                            "permissions.edit_permission_description",
                            "Update the permission name below.",
                        )}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    method="put"
                    action={route("system.permissions.update", permission.id)}
                    options={{ preserveScroll: true, preserveState: true }}
                    onSuccess={() => {
                        onClose();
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
                                    defaultValue={permission.name}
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
                                    onClick={onClose}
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
