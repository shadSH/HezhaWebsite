/**
 * Shapes of the showroom data. The pages read these from
 * `data/catalog.ts` for now; the backend will later send the same shapes
 * as Inertia props, so the components won't need to change.
 */

export type Locale = "en" | "ar" | "ku";

/** A text in every site language (English is the fallback). */
export type Translatable = { en: string } & Partial<Record<Locale, string>>;

/** The two halves of the shop. */
export type World = "watch" | "phone";

/** How a product is drawn until real photos are uploaded. */
export type ArtKind =
    | "watch"
    | "watch-bumper"
    | "watch-dock"
    | "phone-case"
    | "earbuds"
    | "power-bank"
    | "charger"
    | "cable"
    | "screen-protector"
    | "wireless-pad"
    | "stand";

export type BandStyle = "sport" | "loop" | "leather" | "metal" | "braided";

export type ArtSpec = {
    kind: ArtKind;
    /** Watch bands only. */
    band?: BandStyle;
    /** Phone cases: draw the magnetic ring. */
    magsafe?: boolean;
    /** Power banks / chargers: text printed on the product. */
    label?: string;
};

/** Groups used by "Shop by color" and the color filter. */
export type ColorFamily =
    | "black"
    | "white"
    | "grey"
    | "blue"
    | "green"
    | "red"
    | "pink"
    | "orange"
    | "yellow"
    | "purple"
    | "brown"
    | "gold"
    | "clear";

export type ProductColor = {
    id: string;
    name: Translatable;
    /** The color itself, used for swatches and to tint the product drawing. */
    hex: string;
    family: ColorFamily;
};

export type Category = {
    slug: string;
    world: World;
    name: Translatable;
    blurb: Translatable;
    /** Drawing used on category tiles. */
    art: ArtSpec;
    /** Color the tile drawing is shown in. */
    tint: string;
};

export type Brand = {
    slug: string;
    name: string;
    tagline: Translatable;
    /** Accent used on the brand tile. */
    tint: string;
};

export type Variant = {
    color: string;
    inStock: boolean;
    /** A real photo for this color (optional; the drawing is used without it). */
    image?: string;
};

export type SpecRow = {
    /** Key in the "spec" translation group, e.g. "material". */
    label: string;
    /** A plain value ("2 m") or a key in the "value" translation group. */
    value: string;
    translate?: boolean;
};

export type Product = {
    id: number;
    slug: string;
    name: Translatable;
    description: Translatable;
    world: World;
    category: string;
    /** null = sold without a brand name. */
    brand: string | null;
    /** Price in Iraqi dinar. */
    price: number;
    /** The old price when the product is on offer. */
    compareAt?: number;
    art: ArtSpec;
    variants: Variant[];
    /** Device models it fits ("Apple Watch 41/45 mm", "iPhone 16 Pro"...). */
    compatibility: string[];
    /** Keys in the "feature" translation group. */
    features: string[];
    specs: SpecRow[];
    isNew?: boolean;
    isFeatured?: boolean;
    /** ISO date, used for "newest" sorting. */
    addedAt: string;
};
