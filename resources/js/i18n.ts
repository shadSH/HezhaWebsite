import i18next from "i18next";
import Backend from "i18next-http-backend";
import { initReactI18next } from "react-i18next";

export const SUPPORTED_LANGUAGES = ["en", "ar", "ku"] as const;

/**
 * The server decides the language (session or the admin's saved preference)
 * and writes it to <html lang>, which also drives the page direction. Using
 * the same value here keeps the text and the RTL/LTR layout in sync.
 */
function serverLanguage(): string {
    const lang =
        typeof document !== "undefined"
            ? document.documentElement.lang.split("-")[0]
            : "";

    return (SUPPORTED_LANGUAGES as readonly string[]).includes(lang)
        ? lang
        : "en";
}

/**
 * Initialise i18next with only the namespaces this bundle uses
 * ("system" for the admin panel, "website" for the public site).
 */
export function initI18n(namespaces: string[]) {
    return i18next
        .use(Backend)
        .use(initReactI18next)
        .init({
            lng: serverLanguage(),
            supportedLngs: [...SUPPORTED_LANGUAGES],
            fallbackLng: "en",
            load: "languageOnly",
            ns: namespaces,
            defaultNS: namespaces[0],
            backend: {
                loadPath: "/api/translations/{{lng}}/{{ns}}",
            },
            interpolation: {
                escapeValue: false,
                format: (value, format) => {
                    if (format === "uppercase") return value.toUpperCase();
                    if (format === "lowercase") return value.toLowerCase();
                    return value;
                },
            },
            react: {
                useSuspense: false,
            },
            debug: import.meta.env.DEV,
            saveMissing: false,
            missingKeyHandler: (lng, ns, key) => {
                if (import.meta.env.DEV) {
                    console.warn(
                        `Missing translation key: ${ns}:${key} for language: ${lng}`,
                    );
                }
            },
        });
}

export default i18next;
