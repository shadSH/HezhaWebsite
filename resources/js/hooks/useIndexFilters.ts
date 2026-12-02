import { router } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { Filters } from "@/types";

type SortDirection = "asc" | "desc";

interface UseIndexFiltersProps {
    /** Current filters sent by the controller (IndexQuery::filters). */
    filters?: Filters;
    /** URL of the list page, e.g. route("system.admins.index"). */
    routeName: string;
    /** Prop that holds the paginated rows, reloaded on every change. */
    dataKey: string;
}

interface UseIndexFiltersReturn {
    search: string;
    dateFrom: string;
    dateTo: string;
    perPage: number;
    sort: string | null;
    direction: SortDirection;
    setSearch: (value: string) => void;
    setDateFrom: (value: string) => void;
    setDateTo: (value: string) => void;
    handlePageChange: (page: number) => void;
    handlePerPageChange: (perPage: number) => void;
    handleDateRangeChange: (from: string, to: string) => void;
    handleDateRangeClear: () => void;
    handleSortChange: (
        sorting: { column: string; direction: SortDirection } | null,
    ) => void;
    debouncedSearch: string;
}

/**
 * State for the admin list pages: search, date range, page size, sorting and
 * pagination, all applied on the server. Any filter change goes back to page 1.
 */
export function useIndexFilters({
    filters,
    routeName,
    dataKey,
}: UseIndexFiltersProps): UseIndexFiltersReturn {
    const [search, setSearch] = useState(filters?.search ?? "");
    const [dateFrom, setDateFrom] = useState(filters?.date_from ?? "");
    const [dateTo, setDateTo] = useState(filters?.date_to ?? "");
    const [perPage, setPerPage] = useState(Number(filters?.per_page ?? 10));
    const [sort, setSort] = useState<string | null>(filters?.sort ?? null);
    const [direction, setDirection] = useState<SortDirection>(
        filters?.direction ?? "desc",
    );

    const debouncedSearch = useDebounce(search, 400);
    const firstRun = useRef(true);

    const visit = (page: number) => {
        router.get(
            routeName,
            {
                search: debouncedSearch || undefined,
                date_from: dateFrom || undefined,
                date_to: dateTo || undefined,
                per_page: perPage,
                sort: sort ?? undefined,
                direction: sort ? direction : undefined,
                page: page > 1 ? page : undefined,
            },
            {
                only: [dataKey, "filters"],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    // Every filter change reloads the list once, starting again at page 1.
    useEffect(() => {
        if (firstRun.current) {
            firstRun.current = false;
            return;
        }

        visit(1);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch, dateFrom, dateTo, perPage, sort, direction]);

    return {
        search,
        dateFrom,
        dateTo,
        perPage,
        sort,
        direction,
        setSearch,
        setDateFrom,
        setDateTo,
        handlePageChange: (page: number) => visit(page),
        handlePerPageChange: (newPerPage: number) => setPerPage(newPerPage),
        handleDateRangeChange: (from: string, to: string) => {
            setDateFrom(from);
            setDateTo(to);
        },
        handleDateRangeClear: () => {
            setDateFrom("");
            setDateTo("");
        },
        handleSortChange: (sorting) => {
            setSort(sorting?.column ?? null);
            setDirection(sorting?.direction ?? "desc");
        },
        debouncedSearch,
    };
}
