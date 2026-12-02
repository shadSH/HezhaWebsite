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
import { Permission } from "@/types/models/permission";
import { Lang } from "@/types/lang";
import React from "react";
import type { TFunction } from "i18next";

export const columns = (
    onEdit: (permission: Permission) => void,
    onDelete: (permission: Permission) => void,
    canUpdate: boolean,
    canDelete: boolean,
    lang: Lang,
    t: TFunction,
): ColumnDef<Permission>[] => {
    const baseColumns: ColumnDef<Permission>[] = [
        {
            id: "id",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">
                    {t("permissions.id")}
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
                        {t("permissions.name")}
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="text-center">{row.getValue("name")}</div>
            ),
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
                const permission = row.original;

                // Built-in permissions are used by the code and cannot change.
                if (permission.is_built_in) {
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

                                {canUpdate && (
                                    <DropdownMenuItem
                                        onClick={() => onEdit(permission)}
                                    >
                                        <Pencil className="mr-2 h-4 w-4" />
                                        {t("common.edit")}
                                    </DropdownMenuItem>
                                )}

                                {canDelete && (
                                    <DropdownMenuItem
                                        onClick={() => onDelete(permission)}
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
