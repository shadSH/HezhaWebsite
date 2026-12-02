import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { route } from "ziggy-js";
import { router } from "@inertiajs/react";
import type { Admin } from "@/types/models/admin";
import { cn } from "@/lib/utils";
import { Lang } from "@/types/lang";
import React from "react";
import { TFunction } from "i18next";

export const columns = (
    onEdit: (admin: Admin) => void,
    onDelete: (admin: Admin) => void,
    canUpdate: boolean,
    canDelete: boolean,
    lang: Lang,
    t: TFunction,
): ColumnDef<Admin>[] => {
    const baseColumns: ColumnDef<Admin>[] = [
        {
            id: "id",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">
                    {t("admins.id")}
                </div>
            ),
            cell: ({ row }) => (
                <div className="text-center">{row.original.id}</div>
            ),
            enableSorting: false,
            enableHiding: false, // always visible
        },
        {
            accessorKey: "name",
            header: ({ column }) => (
                <div className="text-center">
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting()}
                        className="font-medium text-muted-foreground hover:text-foreground"
                    >
                        {t("admins.name")}
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="text-center">{row.getValue("name")}</div>
            ),
        },
        {
            accessorKey: "email",
            header: ({ column }) => (
                <div className="text-center">
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting()}
                        className="font-medium text-muted-foreground hover:text-foreground"
                    >
                        {t("admins.email")}
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="text-center">{row.getValue("email")}</div>
            ),
        },
        {
            accessorKey: "status",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">
                    {t("admins.status")}
                </div>
            ),
            cell: ({ row }) => {
                const admin = row.original;
                const label =
                    admin.status === "active"
                        ? t("admins.active")
                        : t("admins.inactive");
                const statusClass = cn("text-xs border rounded-full px-3", {
                    "bg-blue-100 text-blue-600 hover:bg-blue-200":
                        admin.status === "active",
                    "bg-gray-100 text-gray-600 hover:bg-gray-200":
                        admin.status === "inactive",
                });

                // Admins can't change their own status or that of an admin
                // with more permissions than they have (the server refuses it).
                if (!canUpdate || !admin.can_manage || admin.is_self) {
                    return (
                        <div className="text-center">
                            <span
                                className={cn(
                                    statusClass,
                                    "inline-block py-1",
                                )}
                            >
                                {label}
                            </span>
                        </div>
                    );
                }

                const handleToggle = () => {
                    router.post(
                        route("system.admins.toggle-status", admin.id),
                        {},
                        { preserveScroll: true },
                    );
                };

                return (
                    <div className="text-center">
                        <Button
                            size="sm"
                            variant="outline"
                            className={statusClass}
                            onClick={handleToggle}
                        >
                            {label}
                        </Button>
                    </div>
                );
            },
        },
    ];

    if (canUpdate || canDelete) {
        baseColumns.push({
            id: "actions",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">
                    {t("common.actions")}
                </div>
            ),
            enableHiding: false,
            cell: ({ row }) => {
                const admin = row.original;
                const showEdit = canUpdate && admin.can_manage;
                const showDelete =
                    canDelete && admin.can_manage && !admin.is_self;

                if (!showEdit && !showDelete) {
                    return null;
                }

                return (
                    <div className="text-center">
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuLabel>
                                    {t("common.actions")}
                                </DropdownMenuLabel>
                                {showEdit && (
                                    <DropdownMenuItem
                                        onClick={() => onEdit(admin)}
                                    >
                                        <Pencil className="mr-2 h-4 w-4" />
                                        {t("common.edit")}
                                    </DropdownMenuItem>
                                )}
                                {showDelete && (
                                    <DropdownMenuItem
                                        onClick={() => onDelete(admin)}
                                    >
                                        <Trash2 className="mr-2 h-4 w-4 text-red-500" />
                                        {t("common.delete")}
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                );
            },
        });
    }

    return baseColumns;
};
