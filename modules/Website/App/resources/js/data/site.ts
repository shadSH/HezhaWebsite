import type { Translatable } from "../types/catalog";

/**
 * Store details shown in the header, footer, contact page and the
 * "Ask on WhatsApp" buttons. Placeholder values: replace them with the
 * client's real details (later they will come from Settings).
 */
export const site = {
    /** Used when Settings > Website name is empty. */
    name: "Hezha",

    /** International format, digits only (used for wa.me links). */
    whatsapp: "9647500000000",
    phone: "+964 750 000 0000",
    email: "hello@hezha.store",

    address: {
        en: "Salim Street, Sulaymaniyah, Kurdistan Region, Iraq",
        ku: "شەقامی سالم، سلێمانی، هەرێمی کوردستان، عێراق",
        ar: "شارع سالم، السليمانية، إقليم كوردستان، العراق",
    } satisfies Translatable,

    /** Link for the "Get directions" buttons. */
    mapUrl: "https://maps.google.com/?q=Salim+Street+Sulaymaniyah",

    /**
     * Opening hours, 0 = Sunday ... 6 = Saturday. `null` = closed.
     * Times are 24h, in the store's local time.
     */
    hours: [
        { day: 0, open: "10:00", close: "22:00" },
        { day: 1, open: "10:00", close: "22:00" },
        { day: 2, open: "10:00", close: "22:00" },
        { day: 3, open: "10:00", close: "22:00" },
        { day: 4, open: "10:00", close: "22:00" },
        { day: 5, open: "16:00", close: "22:00" },
        { day: 6, open: "10:00", close: "22:00" },
    ] as { day: number; open: string; close: string }[],

    /** Shown when Settings > Social media is empty. */
    social: [
        { platform: "instagram", url: "https://instagram.com/" },
        { platform: "facebook", url: "https://facebook.com/" },
        { platform: "tiktok", url: "https://tiktok.com/" },
    ],
};
