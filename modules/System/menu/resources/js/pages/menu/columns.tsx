import { ColumnDef } from "@tanstack/react-table";
import { Link } from "@inertiajs/react";
import { ArrowUpDown, ListTree, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import type { TFunction } from "i18next";
import { route } from "ziggy-js";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Lang } from "@/types/lang";
import type { Menu, MenuLocationOption } from "@/types/models/menu";
import { locationLabel } from "../../components/menu-location";

export const columns = (
    onEdit: (menu: Menu) => void,
    onDelete: (menu: Menu) => void,
    canUpdate: boolean,
    canDelete: boolean,
    lang: Lang,
    t: TFunction,
    locations: MenuLocationOption[] = [],
): ColumnDef<Menu>[] => {
    const sortableHeader =
        (label: string) =>
        ({ column }: { column: { toggleSorting: () => void } }) => (
            <Button
                variant="ghost"
                onClick={() => column.toggleSorting()}
                className="font-medium text-muted-foreground hover:text-foreground"
            >
                {label}
                <ArrowUpDown className="ml-2 h-4 w-4" />
            </Button>
        );

    const baseColumns: ColumnDef<Menu>[] = [
        {
            id: "id",
            header: () => (
                <div className="text-center font-medium text-muted-foreground">
                    {t("menus.id")}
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
            header: sortableHeader(t("menus.name")),
            cell: ({ row }) =>
                row.original.name?.[lang] || row.original.name?.en,
        },
        {
            accessorKey: "location",
            header: sortableHeader(t("menus.location")),
            cell: ({ row }) => (
                <Badge variant="secondary">
                    {locationLabel(t, row.original.location, locations)}
                </Badge>
            ),
        },
        {
            accessorKey: "created_at",
            header: sortableHeader(t("menus.created_at", "Created at")),
            cell: ({ row }) => row.getValue("created_at"),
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
                const menu = row.original;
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
                                    <DropdownMenuItem asChild>
                                        <Link
                                            href={route(
                                                "system.menus.items.index",
                                                menu.id,
                                            )}
                                        >
                                            <ListTree className="mr-2 h-4 w-4" />
                                            {t("menus.manage_items")}
                                        </Link>
                                    </DropdownMenuItem>
                                )}
                                {canUpdate && (
                                    <DropdownMenuItem
                                        onClick={() => onEdit(menu)}
                                    >
                                        <Pencil className="mr-2 h-4 w-4" />
                                        {t("common.edit")}
                                    </DropdownMenuItem>
                                )}
                                {canDelete && (
                                    <DropdownMenuItem
                                        onClick={() => onDelete(menu)}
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
