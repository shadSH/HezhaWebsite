import { useCallback, useEffect, useState } from "react";
import { usePage } from "@inertiajs/react";
import { SharedData } from "@/types";

export type Direction = "rtl" | "ltr";

const rtlLanguages = ["ar", "ku"];

const isRtlLanguage = (lang: string): boolean => {
    return rtlLanguages.includes(lang);
};

const setCookie = (name: string, value: string, days = 365) => {
    if (typeof document === "undefined") {
        return;
    }

    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

const applyDirection = (lang: string) => {
    const isRtl = isRtlLanguage(lang);
    const direction = isRtl ? "rtl" : "ltr";

    if (typeof document !== "undefined") {
        document.documentElement.dir = direction;
        document.body.dir = direction;
    }
};

export function initializeDirection(lang: string) {
    applyDirection(lang);
}

export function useDirection() {
    const { props } = usePage<SharedData>();
    const currentLang: string = props.lang ?? "en";
    const initialDirection: Direction = isRtlLanguage(currentLang)
        ? "rtl"
        : "ltr";

    const [direction, setDirection] = useState<Direction>(initialDirection);

    const updateDirection = useCallback((lang: string) => {
        const newDirection: Direction = isRtlLanguage(lang) ? "rtl" : "ltr";
        setDirection(newDirection);

        // Store in localStorage for client-side persistence...
        localStorage.setItem("direction", newDirection);

        // Store in cookie for SSR...
        setCookie("direction", newDirection);

        applyDirection(lang);
    }, []);

    useEffect(() => {
        updateDirection(currentLang);
    }, [currentLang, updateDirection]);

    return { direction, updateDirection } as const;
}
