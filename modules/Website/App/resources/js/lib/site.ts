import { site } from "../data/site";

/** wa.me link with a ready-written message. */
export function whatsappLink(message?: string) {
    const text = message ? `?text=${encodeURIComponent(message)}` : "";

    return `https://wa.me/${site.whatsapp}${text}`;
}

export const phoneLink = () => `tel:${site.phone.replace(/[^+\d]/g, "")}`;

const toMinutes = (time: string) => {
    const [h, m] = time.split(":").map(Number);

    return h * 60 + m;
};

/** Is the store open right now (in the visitor's clock)? */
export function openStatus(now = new Date()) {
    const today = site.hours.find((entry) => entry.day === now.getDay());
    const minutes = now.getHours() * 60 + now.getMinutes();

    if (!today) {
        return { open: false, today: null };
    }

    return {
        open:
            minutes >= toMinutes(today.open) &&
            minutes < toMinutes(today.close),
        today,
    };
}
