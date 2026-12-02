/** Small helpers for working with the product colors (#rrggbb). */

function toRgb(hex: string): [number, number, number] {
    let value = hex.replace("#", "");

    if (value.length === 3) {
        value = value
            .split("")
            .map((c) => c + c)
            .join("");
    }

    const number = parseInt(value.slice(0, 6), 16);

    return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
}

function toHex([r, g, b]: [number, number, number]): string {
    return (
        "#" +
        [r, g, b]
            .map((c) =>
                Math.round(Math.min(255, Math.max(0, c)))
                    .toString(16)
                    .padStart(2, "0"),
            )
            .join("")
    );
}

/** Blend two colors: amount 0 = a, 1 = b. */
export function mix(a: string, b: string, amount: number): string {
    const ca = toRgb(a);
    const cb = toRgb(b);

    return toHex([
        ca[0] + (cb[0] - ca[0]) * amount,
        ca[1] + (cb[1] - ca[1]) * amount,
        ca[2] + (cb[2] - ca[2]) * amount,
    ]);
}

export const darken = (hex: string, amount: number) =>
    mix(hex, "#000000", amount);
export const lighten = (hex: string, amount: number) =>
    mix(hex, "#ffffff", amount);

/** Relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
    const [r, g, b] = toRgb(hex).map((c) => {
        const s = c / 255;

        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export const isLight = (hex: string) => luminance(hex) > 0.55;
export const isDark = (hex: string) => luminance(hex) < 0.06;

/** The color, nudged lighter or darker so it stays readable as text on the page background. */
export function readableOn(hex: string, darkBackground: boolean): string {
    const l = luminance(hex);

    if (darkBackground && l < 0.12) return mix(hex, "#ffffff", 0.45);
    if (!darkBackground && l > 0.5) return mix(hex, "#000000", 0.35);

    return hex;
}
