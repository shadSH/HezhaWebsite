import React from "react";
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
import { Lang } from "@/types/lang";
import { Category } from "@/types/models/category";
import { TFunction } from "i18next";

export const columns = (
    onEdit: (category: Category) => void,
    onDelete: (category: Category) => void,
    canUpdate: boolean,
    canDelete: boolean,
    lang: Lang,
    t: TFunction,
): ColumnDef<Category>[] => {
    const baseColumns: ColumnDef<Category>[] = [
        {
            id: "id",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">{t("categories.id")}</div>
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
                        {t("categories.name")}
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="text-center">
                    {row.original.name?.[lang] ?? row.original.name.en}
                </div>
            ),
        },
        {
            accessorKey: "parent",
            // Not sortable: the list is sorted on the server, by the category's own columns.
            header: () => (
                <div className="text-center font-medium text-muted-foreground">
                    {t("categories.parent")}
                </div>
            ),
            cell: ({ row }) => (
                <div className="text-center">
                    {row.original.parent ? row.original.parent.name[lang] : "-"}
                </div>
            ),
            enableSorting: false,
        },
        {
            accessorKey: "created_at",
            header: ({ column }) => (
                <div className="text-center">
                    <Button
                        variant="ghost"
                        onClick={() => column.toggleSorting()}
                        className="font-medium text-muted-foreground hover:text-foreground"
                    >
                        {t("categories.created_at")}
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div className="text-center">{row.getValue("created_at")}</div>
            ),
        },
    ];

    if (canUpdate || canDelete) {
        baseColumns.push(        {
            id: "actions",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">{t("common.actions")}</div>
            ),
            enableHiding: false,
            cell: ({ row }) => {
                const category = row.original;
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
                                        onClick={() => onEdit(category)}
                                    >
                                        <Pencil className="mr-2 h-4 w-4" />
                                        {t("common.edit")}
                                    </DropdownMenuItem>
                                )}
                                {canDelete && (
                                    <DropdownMenuItem
                                        onClick={() => onDelete(category)}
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
