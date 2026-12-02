import type { TFunction } from "i18next";
import type { MenuLocation, MenuLocationOption } from "@/types/models/menu";

/**
 * Translated name of a menu location ("Header", "Footer", ...), falling back
 * to the English label sent by the server.
 */
export function locationLabel(
    t: TFunction,
    location: MenuLocation | null | undefined,
    options: MenuLocationOption[] = [],
): string {
    if (!location) {
        return "";
    }

    const fallback =
        options.find((option) => option.value === location)?.label ?? location;

    return t(`menus.locations.${location}`, { defaultValue: fallback });
}
