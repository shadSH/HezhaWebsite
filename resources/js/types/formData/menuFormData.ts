import type { MenuLocation } from "@/types/models/menu";

export type MenuFormData = {
    name: {
        en: string;
        ar: string;
        ku: string;
    };
    location: MenuLocation | "";
};
