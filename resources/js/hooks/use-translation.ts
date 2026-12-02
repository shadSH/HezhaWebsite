import { useTranslation as useI18nTranslation } from "react-i18next";

/**
 * Enhanced useTranslation hook for the consolidated system
 */
export function useTranslation(namespace: string = "system") {
    return useI18nTranslation(namespace);
}

/**
 * Hook for system translations (consolidated - includes auth, navigation, dashboard, users, etc.)
 */
export function useSystemTranslation() {
    return useI18nTranslation("system");
}

/**
 * Hook for website translations
 */
export function useWebsiteTranslation() {
    return useI18nTranslation("website");
}
