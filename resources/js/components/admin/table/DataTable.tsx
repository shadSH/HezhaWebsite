// DataTable.tsx
"use client";

import {
    flexRender,
    getCoreRowModel,
    useReactTable,
    type ColumnDef,
    type SortingState,
    type Updater,
} from "@tanstack/react-table";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";

interface Meta {
    current_page: number;
    last_page: number;
    total: number;
}

interface DataTableProps<TData> {
    columns: ColumnDef<TData>[];
    data: TData[];
    meta?: Meta;
    onPageChange?: (page: number) => void;
    onPerPageChange?: (perPage: number) => void;
    filterColumn?: keyof TData;
    filterPlaceholder?: string;
    toolbarSlot?: React.ReactNode;
    dateRangeSlot?: React.ReactNode;
    onSearch?: (term: string) => void;
    filterInitialValue?: string;
    perPage?: number;
    /** Server-side sorting: the column and direction currently applied. */
    sort?: string | null;
    direction?: "asc" | "desc";
    onSortChange?: (
        sorting: { column: string; direction: "asc" | "desc" } | null,
    ) => void;
}

export function DataTable<TData>({
    columns,
    data,
    meta,
    onPageChange,
    onPerPageChange,
    filterPlaceholder,
    toolbarSlot,
    dateRangeSlot,
    onSearch,
    filterInitialValue = "",
    perPage = 10,
    sort = null,
    direction = "desc",
    onSortChange,
}: DataTableProps<TData>) {
    const [columnVisibility, setColumnVisibility] = React.useState({});

    // Rows are paginated on the server, so sorting is too: the table only
    // shows the current order and reports clicks to the page.
    const sorting: SortingState = sort
        ? [{ id: sort, desc: direction === "desc" }]
        : [];

    const handleSortingChange = (updater: Updater<SortingState>) => {
        const next = typeof updater === "function" ? updater(sorting) : updater;
        const first = next[0];

        onSortChange?.(
            first
                ? { column: first.id, direction: first.desc ? "desc" : "asc" }
                : null,
        );
    };

    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
        manualSorting: true,
        manualPagination: true,
        onSortingChange: handleSortingChange,
        onColumnVisibilityChange: setColumnVisibility,
        state: {
            sorting,
            columnVisibility,
        },
        enableSortingRemoval: true,
        enableSorting: Boolean(onSortChange),
    });

    return (
        <div className="w-full">
            <div className="flex items-center py-4">
                <div className="flex items-center gap-4 flex-1">
                    {onSearch && (
                        <div className="flex items-center gap-2">
                            <Input
                                defaultValue={filterInitialValue}
                                placeholder={filterPlaceholder}
                                className="max-w-sm"
                                onChange={(e) => onSearch?.(e.target.value)}
                            />
                        </div>
                    )}

                    {dateRangeSlot && <div>{dateRangeSlot}</div>}
                </div>

                {toolbarSlot && <div className="ml-4">{toolbarSlot}</div>}

                <div className="flex items-center gap-2 ml-auto">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline">
                                Columns <ChevronDown className="ml-2 h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            {table
                                .getAllColumns()
                                .filter((column) => column.getCanHide())
                                .map((column) => (
                                    <DropdownMenuCheckboxItem
                                        key={column.id}
                                        className="capitalize"
                                        checked={column.getIsVisible()}
                                        onCheckedChange={(value) =>
                                            column.toggleVisibility(value)
                                        }
                                    >
                                        {column.id}
                                    </DropdownMenuCheckboxItem>
                                ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    {onPerPageChange && (
                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">
                                Show:
                            </span>
                            <select
                                value={perPage}
                                onChange={(e) =>
                                    onPerPageChange(Number(e.target.value))
                                }
                                className="border border-input bg-background px-3 py-1 text-sm rounded-md"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                            <span className="text-sm text-muted-foreground">
                                entries
                            </span>
                        </div>
                    )}
                </div>
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => (
                                    <TableHead key={header.id}>
                                        {header.isPlaceholder
                                            ? null
                                            : flexRender(
                                                  header.column.columnDef
                                                      .header,
                                                  header.getContext(),
                                              )}
                                    </TableHead>
                                ))}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {table.getRowModel().rows.length ? (
                            table.getRowModel().rows.map((row) => (
                                <TableRow key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <TableCell key={cell.id}>
                                            {flexRender(
                                                cell.column.columnDef.cell,
                                                cell.getContext(),
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell
                                    colSpan={columns.length}
                                    className="h-24 text-center"
                                >
                                    No results.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-end space-x-2 py-4">
                <div className="text-sm text-muted-foreground flex-1">
                    {meta ? `${meta.total} total` : null}
                </div>

                {meta && onPageChange && (
                    <div className="space-x-1 flex items-center">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(meta.current_page - 1)}
                            disabled={meta.current_page === 1}
                        >
                            Previous
                        </Button>

                        {(() => {
                            const totalPages = meta.last_page;
                            const currentPage = meta.current_page;
                            const pages = [];

                            // Always show first page
                            pages.push(1);

                            if (totalPages <= 7) {
                                // If total pages <= 7, show all pages
                                for (let i = 2; i <= totalPages; i++) {
                                    pages.push(i);
                                }
                            } else {
                                // Show smart pagination
                                if (currentPage <= 4) {
                                    // Near the beginning: 1, 2, 3, 4, 5, ..., last
                                    for (let i = 2; i <= 5; i++) {
                                        pages.push(i);
                                    }
                                    pages.push("...");
                                    pages.push(totalPages);
                                } else if (currentPage >= totalPages - 3) {
                                    // Near the end: 1, ..., last-4, last-3, last-2, last-1, last
                                    pages.push("...");
                                    for (
                                        let i = totalPages - 4;
                                        i <= totalPages;
                                        i++
                                    ) {
                                        pages.push(i);
                                    }
                                } else {
                                    // In the middle: 1, ..., current-1, current, current+1, ..., last
                                    pages.push("...");
                                    pages.push(currentPage - 1);
                                    pages.push(currentPage);
                                    pages.push(currentPage + 1);
                                    pages.push("...");
                                    pages.push(totalPages);
                                }
                            }

                            return pages.map((page, index) => (
                                <div key={index}>
                                    {page === "..." ? (
                                        <span className="px-3 py-2 text-sm text-muted-foreground">
                                            ...
                                        </span>
                                    ) : (
                                        <Button
                                            variant={
                                                currentPage === page
                                                    ? "default"
                                                    : "outline"
                                            }
                                            size="sm"
                                            onClick={() =>
                                                onPageChange(page as number)
                                            }
                                        >
                                            {page}
                                        </Button>
                                    )}
                                </div>
                            ));
                        })()}

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(meta.current_page + 1)}
                            disabled={meta.current_page === meta.last_page}
                        >
                            Next
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
