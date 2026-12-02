import { Link } from "@inertiajs/react";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { route } from "ziggy-js";
import { cn } from "@/lib/utils";
import { useLocale } from "../hooks/useLocale";
import { getBrand, getCategory, getColor, productColors } from "../lib/catalog";
import type { Product } from "../types/catalog";
import ColorSwatches from "./ColorSwatches";
import ProductArt from "./ProductArt";
import { Price, ProductBadges } from "./ui";

type Props = {
    product: Product;
    /** Color to show first (e.g. from "Shop by color"). */
    initialColor?: string;
    className?: string;
    /** Tall poster layout used in horizontal shelves. */
    variant?: "grid" | "shelf";
};

export default function ProductCard({
    product,
    initialColor,
    className,
    variant = "grid",
}: Props) {
    const { tr, t } = useLocale();
    const [colorId, setColorId] = useState(
        initialColor ?? product.variants[0].color,
    );

    useEffect(() => {
        if (initialColor) setColorId(initialColor);
    }, [initialColor]);

    const color = getColor(colorId);
    const brand = getBrand(product.brand);
    const category = getCategory(product.category);
    const variantInfo = product.variants.find((v) => v.color === colorId);
    const href =
        route("website.products.show", { slug: product.slug }) +
        `?color=${colorId}`;

    return (
        <article
            className={cn(
                "group relative flex flex-col overflow-hidden rounded-3xl border border-border bg-card text-card-foreground transition-all duration-500 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_30px_60px_-30px_color-mix(in_oklch,var(--ambient)_55%,transparent)]",
                className,
            )}
            style={
                {
                    "--ambient": color.hex,
                    transition:
                        "--ambient .6s ease, transform .5s, box-shadow .5s",
                } as CSSProperties
            }
        >
            {/* Visual */}
            <div
                className={cn(
                    "relative overflow-hidden",
                    variant === "shelf" ? "aspect-[4/4.6]" : "aspect-square",
                )}
            >
                <div
                    aria-hidden
                    className="absolute inset-0 transition-opacity duration-700"
                    style={{
                        background:
                            "radial-gradient(circle at 50% 55%, color-mix(in oklch, var(--ambient) 32%, transparent), transparent 62%), linear-gradient(to bottom, var(--surface), var(--card))",
                    }}
                />
                <div
                    aria-hidden
                    className="absolute inset-x-[20%] bottom-[9%] h-[7%] rounded-[50%] bg-black/25 blur-lg transition-all duration-500 group-hover:inset-x-[26%] group-hover:opacity-60"
                />
                {variantInfo?.image ? (
                    <img
                        src={variantInfo.image}
                        alt={`${tr(product.name)} – ${tr(color.name)}`}
                        className="absolute inset-0 size-full object-contain p-[12%] transition-transform duration-700 group-hover:-translate-y-2 group-hover:scale-105"
                        loading="lazy"
                    />
                ) : (
                    <div className="absolute inset-0 p-[13%] transition-transform duration-700 ease-out group-hover:-translate-y-2 group-hover:scale-[1.06]">
                        <ProductArt
                            art={product.art}
                            color={color.hex}
                            clear={color.family === "clear"}
                            title={`${tr(product.name)} – ${tr(color.name)}`}
                        />
                    </div>
                )}

                <ProductBadges
                    product={product}
                    className="absolute start-4 top-4"
                />
                {variantInfo && !variantInfo.inStock && (
                    <span className="absolute end-4 top-4 rounded-full bg-background/80 px-2.5 py-1 text-[11px] font-semibold text-muted-foreground backdrop-blur">
                        {t("product.soldOut")}
                    </span>
                )}

                <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 px-4 pb-3">
                    <ColorSwatches
                        colors={productColors(product)}
                        value={colorId}
                        onChange={setColorId}
                        size="sm"
                        limit={5}
                        className="flex-nowrap gap-1"
                    />
                    <span className="truncate rounded-full bg-background/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground backdrop-blur">
                        {tr(color.name)}
                    </span>
                </div>
            </div>

            {/* Info */}
            <div className="flex flex-1 flex-col gap-1.5 p-5 pt-4">
                <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase rtl:tracking-normal">
                    <span className={cn(!brand && "text-muted-foreground/80")}>
                        {brand ? brand.name : t("brand.none")}
                    </span>
                    <span className="size-1 rounded-full bg-border" />
                    <span className="truncate">{tr(category?.name)}</span>
                </div>
                <h3 className="text-base leading-snug font-semibold">
                    <Link
                        href={href}
                        className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                    >
                        {tr(product.name)}
                    </Link>
                </h3>
                <div className="mt-auto flex items-end justify-between gap-3 pt-2">
                    <Price product={product} />
                    <span
                        aria-hidden
                        className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary transition-all duration-500 group-hover:bg-primary group-hover:text-primary-foreground"
                    >
                        <ArrowUpRight className="size-4 transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100" />
                    </span>
                </div>
            </div>
        </article>
    );
}
