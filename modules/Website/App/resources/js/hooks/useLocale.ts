import { usePage } from "@inertiajs/react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import type { SharedData } from "@/types";
import { site } from "../data/site";
import type { Locale, Translatable } from "../types/catalog";

const numberFormat = new Intl.NumberFormat("en-US");

/**
 * Everything a website component needs for the current language:
 * `t` for interface text (public/locales/{lang}/website.json),
 * `tr` for data in several languages, and price formatting.
 */
export function useLocale() {
    const { t } = useTranslation("website");
    const { props } = usePage<SharedData>();
    const lang = ((props.lang as string) ?? "en") as Locale;
    const isRtl = lang === "ar" || lang === "ku";

    const tr = useCallback(
        (text?: Translatable | Record<string, string> | null) => {
            if (!text) return "";

            return (
                (text as Record<string, string>)[lang] ||
                (text as Record<string, string>).en ||
                Object.values(text)[0] ||
                ""
            );
        },
        [lang],
    );

    const price = useCallback(
        (amount: number) => `${numberFormat.format(amount)} ${t("currency")}`,
        [t],
    );

    // From data/site.ts for now; the backend part will switch this to Settings > Website name.
    const siteName = site.name;

    return {
        t,
        tr,
        lang,
        isRtl,
        dir: isRtl ? "rtl" : "ltr",
        price,
        siteName,
    } as const;
}
