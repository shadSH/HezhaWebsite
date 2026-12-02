import { DataTable } from "@/components/admin/table/DataTable";
import type { ColumnDef } from "@tanstack/react-table";
import type { Paginated } from "@/types/paginated";
import { Skeleton } from "@/components/ui/skeleton";

import React from "react";

type ResourceTableProps<T> = {
    data: T[];
    meta?: Paginated<T>["meta"];
    columns: ColumnDef<T>[];
    filterColumn?: keyof T;
    filterPlaceholder?: string;
    toolbarSlot?: React.ReactNode;
    dateRangeSlot?: React.ReactNode;
    onPageChange?: (page: number) => void;
    onPerPageChange?: (perPage: number) => void;
    onSearch?: (search: string) => void;
    filterInitialValue?: string;
    loading?: boolean;
    perPage?: number;
    sort?: string | null;
    direction?: "asc" | "desc";
    onSortChange?: (
        sorting: { column: string; direction: "asc" | "desc" } | null,
    ) => void;
};

export default function ResourceTable<T>({
    data,
    meta,
    columns,
    filterColumn,
    filterPlaceholder = "Filter...",
    toolbarSlot,
    dateRangeSlot,
    onPageChange,
    onPerPageChange,
    onSearch,
    filterInitialValue,
    loading = false,
    perPage = 10,
    sort,
    direction,
    onSortChange,
}: ResourceTableProps<T>) {
    if (loading) {
        return (
            <div className="rounded-md border">
                <div className="grid gap-4 p-4">
                    {Array.from({ length: 10 }).map((_, i) => (
                        <div key={i} className="flex gap-4">
                            {Array.from({ length: columns.length }).map(
                                (_, j) => (
                                    <Skeleton key={j} className="h-6 w-full" />
                                ),
                            )}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <DataTable
            columns={columns}
            data={data}
            meta={meta}
            onPageChange={onPageChange}
            onSearch={onSearch}
            filterColumn={filterColumn}
            filterPlaceholder={filterPlaceholder}
            filterInitialValue={filterInitialValue}
            toolbarSlot={toolbarSlot}
            dateRangeSlot={dateRangeSlot}
            perPage={perPage}
            onPerPageChange={onPerPageChange}
            sort={sort}
            direction={direction}
            onSortChange={onSortChange}
        />
    );
}
