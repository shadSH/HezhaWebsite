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
import { Label } from "@/components/ui/label";
import { Role } from "@/types/models/role";
import SelectSearch from "@/components/selectSearch";
import { TFunction } from "i18next";

interface CreateProps {
    open: boolean;
    setOpen: (val: boolean) => void;
    roles: { data: Role[] };
    t: TFunction;
}

export function Create({ open, setOpen, roles, t }: CreateProps) {
    const [roleId, setRoleId] = useState<number | null>(null);

    const roleOptions = roles.data.map((role: Role) => ({
        label: role.name,
        value: role.id,
    }));

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{t("admins.add_new_admin")}</DialogTitle>
                    <DialogDescription>
                        {t("admins.add_admin_description")}
                    </DialogDescription>
                </DialogHeader>

                <Form
                    method="post"
                    action={route("system.admins.store")}
                    options={{ preserveScroll: true, preserveState: true }}
                    onSuccess={() => {
                        setRoleId(null);
                        setOpen(false);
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
