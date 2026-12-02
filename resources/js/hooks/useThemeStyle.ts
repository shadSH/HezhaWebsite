import { usePage } from "@inertiajs/react";
import { useEffect } from "react";
import type { SharedData } from "@/types";

/**
 * Keeps the <style id="app-theme"> element (rendered by the Blade layout)
 * in sync with the theme from Settings > Theme, so a saved theme shows up
 * immediately, without reloading the page.
 */
export function useThemeStyle() {
    const css = usePage<SharedData>().props.settings?.theme_css ?? "";

    useEffect(() => {
        const element = document.getElementById("app-theme");

        if (element && element.textContent !== css) {
            element.textContent = css;
        }
    }, [css]);
}
