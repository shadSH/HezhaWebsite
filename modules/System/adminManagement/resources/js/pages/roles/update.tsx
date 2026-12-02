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
import { Role } from "@/types/models/role";
import type { TFunction } from "i18next";

interface Props {
    open: boolean;
    onClose: () => void;
    role: Role;
    t: TFunction;
}

export default function Update({ open, onClose, role, t }: Props) {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("roles.edit_role")}</DialogTitle>
                    <DialogDescription>
                        {t(
                            "roles.edit_role_description",
                            "Update the role name below.",
                        )}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    method="put"
                    action={route("system.roles.update", role.id)}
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
                                    {t("roles.role_name")}
                                </Label>
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={role.name}
                                    placeholder={t(
                                        "roles.placeholders.role_name",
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
