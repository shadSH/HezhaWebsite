import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import {
    ArrowUpDown,
    MoreHorizontal,
    Pencil,
    ShieldPlus,
    Trash2,
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import type { Role } from "@/types/models/role";
import { Link } from "@inertiajs/react";
import { route } from "ziggy-js";
import { Lang } from "@/types/lang";
import React from "react";
import type { TFunction } from "i18next";

export const columns = (
    onEdit: (role: Role) => void,
    onDelete: (role: Role) => void,
    canUpdate: boolean,
    canDelete: boolean,
    canAssign: boolean,
    lang: Lang,
    t: TFunction,
): ColumnDef<Role>[] => {
    const baseColumns: ColumnDef<Role>[] = [
        {
            id: "id",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">
                    {t("roles.id")}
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
                        {t("roles.name")}
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="text-center">{row.getValue("name")}</div>
            ),
        },
    ];

    if (canAssign || canUpdate || canDelete) {
        baseColumns.push({
            id: "actions",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">
                    {t("common.actions")}
                </div>
            ),
            enableHiding: false,
            cell: ({ row }) => {
                const role = row.original;

                // The admin role always keeps every permission and its name.
                if (role.is_protected) {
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

                                {canAssign && (
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href={route(
                                                "system.roles.create.assign-permissions",
                                                role.id,
                                            )}
                                            className="flex items-center"
                                        >
                                            <ShieldPlus className="mr-2 h-4 w-4" />
                                            {t("roles.assign_permissions")}
                                        </Link>
                                    </DropdownMenuItem>
                                )}

                                {canUpdate && (
                                    <DropdownMenuItem
                                        onClick={() => onEdit(role)}
                                    >
                                        <Pencil className="mr-2 h-4 w-4" />
                                        {t("common.edit")}
                                    </DropdownMenuItem>
                                )}

                                {canDelete && (
                                    <DropdownMenuItem
                                        onClick={() => onDelete(role)}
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
