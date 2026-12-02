/**
 * Same rule as the server (StoreMenuItemsRequest): relative links, anchors,
 * http(s), mailto and tel only. Empty is allowed (an item without a link).
 */
export function isSafeMenuUrl(url: string): boolean {
    const value = url.trim();

    if (value === "") {
        return true;
    }

    if (value.startsWith("/")) {
        return !value.startsWith("//");
    }

    return (
        value.startsWith("#") ||
        value.startsWith("?") ||
        /^(https?:\/\/|mailto:|tel:)/i.test(value)
    );
}
