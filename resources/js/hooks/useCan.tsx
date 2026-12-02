import { usePage } from "@inertiajs/react";
import { SharedData } from "@/types";

export const useCan = (permission: string): boolean => {
    const { props } = usePage<SharedData>();
    return props.auth?.permissions?.includes(permission) ?? false;
};
