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
import React, { useState } from "react";
import { route } from "ziggy-js";
import type { Admin } from "@/types/models/admin";
import { Label } from "@/components/ui/label";
import { Role } from "@/types/models/role";
import SelectSearch from "@/components/selectSearch";
import { TFunction } from "i18next";

interface Props {
    open: boolean;
    onClose: () => void;
    admin: Admin;
    roles: { data: Role[] };
    t: TFunction;
}

export default function Update({ open, onClose, admin, roles, t }: Props) {
    const [roleId, setRoleId] = useState<number | null>(
        admin.role?.id ?? null,
    );

    const roleOptions = roles.data.map((role: Role) => ({
        label: role.name,
        value: role.id,
    }));

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("admins.edit_admin")}</DialogTitle>
                    <DialogDescription>
                        {t("admins.edit_admin_description")}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    method="put"
                    action={route("system.admins.update", admin.id)}
                    options={{ preserveScroll: true, preserveState: true }}
                    onSuccess={() => {
                        onClose();
                    }}
                    className="space-y-4"
                >
                    {({ errors, processing }) => (
                        <>
                            <div>
                                <Label htmlFor="name">{t("admins.name")}</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={admin.name}
                                    placeholder={t("admins.placeholders.name")}
                                />
                                {errors.name && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="email">
                                    {t("admins.email")}
                                </Label>
                                <Input
                                    id="email"
                                    name="email"
                                    defaultValue={admin.email}
                                    placeholder={t("admins.placeholders.email")}
                                />
                                {errors.email && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <SelectSearch
                                    name="role_id"
                                    label={t("admins.select_role")}
                                    items={roleOptions}
                                    value={roleId}
                                    onChange={(id: number | null) =>
                                        setRoleId(id)
                                    }
                                />
                                <input
                                    type="hidden"
                                    name="role_id"
                                    value={roleId ?? ""}
                                />
                                {errors.role_id && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors.role_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="password">
                                    {t("admins.password")}
                                </Label>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    placeholder={t(
                                        "admins.placeholders.password",
                                    )}
                                />
                                {errors.password && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <div>
                                <Label htmlFor="password_confirmation">
                                    {t("admins.password_confirmation")}
                                </Label>
                                <Input
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    type="password"
                                    placeholder={t(
                                        "admins.placeholders.password_confirmation",
                                    )}
                                />
                                {errors.password_confirmation && (
                                    <p className="text-sm text-red-600 mt-1">
                                        {errors.password_confirmation}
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
