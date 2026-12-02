/**
 * Color helpers for the theme editor. Themes are stored in OKLCH (like the
 * stylesheet); the browser's color picker works in hex.
 */

let context: CanvasRenderingContext2D | null | undefined;

/** Any CSS color the browser understands -> "#rrggbb" (for <input type="color">). */
export function toHex(color: string): string {
    if (typeof document === "undefined") {
        return "#000000";
    }

    context ??= document.createElement("canvas").getContext("2d", { willReadFrequently: true });

    if (!context) {
        return "#000000";
    }

    // Drawing the color lets the browser convert (and gamut-map) it to sRGB.
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = "#000";
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);

    const [r, g, b] = context.getImageData(0, 0, 1, 1).data;

    return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

const round = (value: number, digits: number) => Number(value.toFixed(digits));

/** "#2563eb" -> "oklch(0.546 0.215 262.9)" (Björn Ottosson's OKLab formulas). */
export function hexToOklch(hex: string): string {
    const value = hex.replace("#", "");
    const full = value.length === 3 ? value.replace(/./g, (c) => c + c) : value.slice(0, 6);
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);

    const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    const [lr, lg, lb] = [linear(r), linear(g), linear(b)];

    const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
    const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
    const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);

    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

    const chroma = Math.sqrt(A * A + B * B);
    let hue = (Math.atan2(B, A) * 180) / Math.PI;

    if (hue < 0) {
        hue += 360;
    }

    // Greys have no meaningful hue.
    return chroma < 0.0005
        ? `oklch(${round(L, 3)} 0 0)`
        : `oklch(${round(L, 3)} ${round(chroma, 3)} ${round(hue, 1)})`;
}
