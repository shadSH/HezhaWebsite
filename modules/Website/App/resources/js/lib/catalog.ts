import { brands, categories, colors, products } from "../data/catalog";
import type {
    ColorFamily,
    Product,
    ProductColor,
    World,
} from "../types/catalog";

const colorMap = new Map(colors.map((color) => [color.id, color]));
const categoryMap = new Map(
    categories.map((category) => [category.slug, category]),
);
const brandMap = new Map(brands.map((brand) => [brand.slug, brand]));

export const getColor = (id: string): ProductColor =>
    colorMap.get(id) ?? {
        id,
        hex: "#888888",
        family: "grey",
        name: { en: id },
    };

export const getCategory = (slug: string) => categoryMap.get(slug);
export const getBrand = (slug: string | null) =>
    slug ? brandMap.get(slug) : undefined;
export const getProduct = (slug: string) =>
    products.find((product) => product.slug === slug);

export const productColors = (product: Product): ProductColor[] =>
    product.variants.map((variant) => getColor(variant.color));

/** First color of the product that belongs to the family (for "Shop by color"). */
export function variantInFamily(product: Product, family: ColorFamily | null) {
    if (!family) {
        return product.variants[0];
    }

    return (
        product.variants.find(
            (variant) => getColor(variant.color).family === family,
        ) ?? product.variants[0]
    );
}

export const discountPercent = (product: Product) =>
    product.compareAt
        ? Math.round((1 - product.price / product.compareAt) * 100)
        : 0;

export const isInStock = (product: Product) =>
    product.variants.some((variant) => variant.inStock);

/* ------------------------------------------------------------------ */
/* Filtering                                                           */
/* ------------------------------------------------------------------ */

export type SortKey = "featured" | "newest" | "price-asc" | "price-desc";

export type Filters = {
    q: string;
    world: World | null;
    categories: string[];
    /** Brand slugs; "none" = products without a brand. */
    brands: string[];
    colors: ColorFamily[];
    maxPrice: number | null;
    onSale: boolean;
    sort: SortKey;
};

export const emptyFilters: Filters = {
    q: "",
    world: null,
    categories: [],
    brands: [],
    colors: [],
    maxPrice: null,
    onSale: false,
    sort: "featured",
};

export const PRICE_STEPS = [5000, 10000, 20000, 35000, 50000];

const list = (value: string | null) =>
    value ? value.split(",").filter(Boolean) : [];

export function filtersFromQuery(search: string): Filters {
    const params = new URLSearchParams(search);
    const world = params.get("world");
    const sort = params.get("sort");
    const max = Number(params.get("max"));

    return {
        q: params.get("q") ?? "",
        world: world === "watch" || world === "phone" ? world : null,
        categories: list(params.get("category")),
        brands: list(params.get("brand")),
        colors: list(params.get("color")) as ColorFamily[],
        maxPrice: Number.isFinite(max) && max > 0 ? max : null,
        onSale: params.get("sale") === "1",
        sort:
            sort === "newest" || sort === "price-asc" || sort === "price-desc"
                ? sort
                : "featured",
    };
}

export function filtersToQuery(filters: Filters): string {
    const params = new URLSearchParams();

    if (filters.q) params.set("q", filters.q);
    if (filters.world) params.set("world", filters.world);
    if (filters.categories.length)
        params.set("category", filters.categories.join(","));
    if (filters.brands.length) params.set("brand", filters.brands.join(","));
    if (filters.colors.length) params.set("color", filters.colors.join(","));
    if (filters.maxPrice) params.set("max", String(filters.maxPrice));
    if (filters.onSale) params.set("sale", "1");
    if (filters.sort !== "featured") params.set("sort", filters.sort);

    const query = params.toString();

    return query ? `?${query}` : "";
}

export function countActiveFilters(filters: Filters) {
    return (
        (filters.world ? 1 : 0) +
        filters.categories.length +
        filters.brands.length +
        filters.colors.length +
        (filters.maxPrice ? 1 : 0) +
        (filters.onSale ? 1 : 0)
    );
}

/** Lower-case text of every language, so searching works in any of them. */
function searchText(product: Product) {
    const category = getCategory(product.category);
    const brand = getBrand(product.brand);

    return [
        ...Object.values(product.name),
        ...Object.values(category?.name ?? {}),
        brand?.name ?? "",
        ...product.compatibility,
        ...product.variants.flatMap((variant) =>
            Object.values(getColor(variant.color).name),
        ),
    ]
        .join(" ")
        .toLowerCase();
}

export function searchProducts(query: string, source: Product[] = products) {
    const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);

    if (!words.length) {
        return source;
    }

    return source.filter((product) => {
        const text = searchText(product);

        return words.every((word) => text.includes(word));
    });
}

export function applyFilters(
    filters: Filters,
    source: Product[] = products,
): Product[] {
    let result = searchProducts(filters.q, source).filter((product) => {
        if (filters.world && product.world !== filters.world) return false;
        if (
            filters.categories.length &&
            !filters.categories.includes(product.category)
        )
            return false;
        if (
            filters.brands.length &&
            !filters.brands.includes(product.brand ?? "none")
        )
            return false;
        if (filters.maxPrice && product.price > filters.maxPrice) return false;
        if (filters.onSale && !product.compareAt) return false;
        if (
            filters.colors.length &&
            !product.variants.some((variant) =>
                filters.colors.includes(getColor(variant.color).family),
            )
        )
            return false;

        return true;
    });

    result = [...result];

    switch (filters.sort) {
        case "newest":
            result.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
            break;
        case "price-asc":
            result.sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            result.sort((a, b) => b.price - a.price);
            break;
        default:
            result.sort(
                (a, b) =>
                    Number(!!b.isFeatured) - Number(!!a.isFeatured) ||
                    Number(!!b.isNew) - Number(!!a.isNew) ||
                    b.addedAt.localeCompare(a.addedAt),
            );
    }

    return result;
}

/** Products from the same category first, then the same world. */
export function relatedProducts(product: Product, count = 4): Product[] {
    const others = products.filter((other) => other.id !== product.id);
    const sameCategory = others.filter(
        (other) => other.category === product.category,
    );
    const sameWorld = others.filter(
        (other) =>
            other.world === product.world &&
            other.category !== product.category,
    );

    return [...sameCategory, ...sameWorld, ...others]
        .filter((p, i, all) => all.indexOf(p) === i)
        .slice(0, count);
}

export const productsInCategory = (slug: string) =>
    products.filter((product) => product.category === slug);
export const productsOfBrand = (slug: string | null) =>
    products.filter((product) => product.brand === slug);

export const newestProducts = (count = 8) =>
    [...products]
        .sort((a, b) => b.addedAt.localeCompare(a.addedAt))
        .slice(0, count);

export const featuredProducts = () =>
    products.filter((product) => product.isFeatured);

/** Families that at least one product is available in, in palette order. */
export function availableFamilies(): ColorFamily[] {
    const used = new Set(
        products.flatMap((product) =>
            product.variants.map((v) => getColor(v.color).family),
        ),
    );

    return (
        [
            "black",
            "white",
            "grey",
            "blue",
            "green",
            "red",
            "pink",
            "orange",
            "yellow",
            "purple",
            "brown",
            "gold",
            "clear",
        ] as ColorFamily[]
    ).filter((family) => used.has(family));
}
