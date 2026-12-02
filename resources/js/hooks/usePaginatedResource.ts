import useSWR from "swr";
import { useRef } from "react";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

type PaginatedResponse<T> = {
    data: T[];
    meta: {
        current_page: number;
        last_page: number;
        total: number;
        from: number;
        to: number;
        [key: string]: unknown; // optional fallback for extra fields
    };
};

export function usePaginatedResource<T>(endpoint: string, page: number = 1) {
    const url = `${endpoint}?page=${page}`;

    const previousData = useRef<PaginatedResponse<T> | undefined>(undefined);

    const { data, error, isLoading } = useSWR<PaginatedResponse<T>>(
        url,
        fetcher,
        {
            onSuccess: (newData) => {
                previousData.current = newData;
            },
        },
    );

    const fallbackData = data ?? previousData.current;

    return {
        data: fallbackData,
        error,
        loading: !data && !fallbackData, // only true on first load
    };
}
