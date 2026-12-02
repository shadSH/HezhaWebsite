import { Head, Link } from "@inertiajs/react";
import { ArrowUpRight, BadgeCheck } from "lucide-react";
import type { CSSProperties } from "react";
import { route } from "ziggy-js";
import ProductArt from "../../components/ProductArt";
import { Eyebrow, Reveal, Title } from "../../components/ui";
import VisitBanner from "../../components/VisitBanner";
import { brands } from "../../data/catalog";
import { useLocale } from "../../hooks/useLocale";
import WebsiteLayout from "../../layouts/website-layout";
import { getCategory, getColor, productsOfBrand } from "../../lib/catalog";
import type { Product } from "../../types/catalog";

export default function Brands() {
    const { t } = useLocale();
    const unbranded = productsOfBrand(null);

    return (
        <WebsiteLayout>
            <Head title={t("brandsPage.metaTitle")} />

            <section className="relative isolate overflow-hidden pt-32 pb-12">
                <div
                    aria-hidden
                    className="bg-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]"
                />
                <div
                    aria-hidden
                    className="absolute -top-40 start-1/3 -z-10 size-[520px] rounded-full bg-primary/20 blur-[120px]"
                />
                <div className="site-container max-w-4xl text-center">
                    <Eyebrow>{t("brandsPage.eyebrow")}</Eyebrow>
                    <Title
                        as="h1"
                        accent={t("brandsPage.accent")}
                        className="mt-5 text-5xl sm:text-7xl"
                    >
                        {t("brandsPage.title")}
                    </Title>
                    <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
                        {t("brandsPage.description")}
                    </p>
                </div>
            </section>

            <section className="site-container grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {brands.map((brand, index) => (
                    <Reveal key={brand.slug} delay={(index % 3) * 0.08}>
                        <BrandCard
                            href={
                                route("website.products") +
                                `?brand=${brand.slug}`
                            }
                            name={brand.name}
                            tagline={brand.tagline}
                            tint={brand.tint}
                            products={productsOfBrand(brand.slug)}
                        />
                    </Reveal>
                ))}
            </section>

            {/* Unbranded */}
            <section className="site-container mt-5">
                <Reveal>
                    <Link
                        href={route("website.products") + "?brand=none"}
                        className="group relative grid overflow-hidden rounded-[2rem] border border-dashed border-foreground/25 bg-surface p-8 transition-colors hover:border-primary sm:p-10 lg:grid-cols-[1fr_1.2fr] lg:items-center"
                    >
                        <div>
                            <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-accent-foreground">
                                {t("common.productsCount", {
                                    count: unbranded.length,
                                })}
                            </span>
                            <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-4xl">
                                {t("brandsPage.unbrandedTitle")}
                            </h2>
                            <p className="mt-3 max-w-md text-muted-foreground">
                                {t("brandsPage.unbrandedText")}
                            </p>
                            <ul className="mt-6 space-y-2 text-sm">
                                {[
                                    t("home.brands.point1"),
                                    t("home.brands.point2"),
                                ].map((point) => (
                                    <li
                                        key={point}
                                        className="flex items-center gap-2"
                                    >
                                        <BadgeCheck className="size-4 text-primary" />
                                        {point}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="mt-8 flex justify-center gap-2 lg:mt-0">
                            {unbranded.slice(0, 4).map((product, index) => (
                                <div
                                    key={product.id}
                                    className="w-1/4 transition-transform duration-500 group-hover:-translate-y-2"
                                    style={{
                                        transitionDelay: `${index * 60}ms`,
                                    }}
                                >
                                    <ProductArt
                                        art={product.art}
                                        color={
                                            getColor(product.variants[0].color)
                                                .hex
                                        }
                                        clear={
                                            getColor(product.variants[0].color)
                                                .family === "clear"
                                        }
                                    />
                                </div>
                            ))}
                        </div>
                    </Link>
                </Reveal>
            </section>

            <VisitBanner />
        </WebsiteLayout>
    );
}

function BrandCard({
    href,
    name,
    tagline,
    tint,
    products,
}: {
    href: string;
    name: string;
    tagline: Record<string, string> & { en: string };
    tint: string;
    products: Product[];
}) {
    const { t, tr } = useLocale();
    const categoryNames = [
        ...new Set(products.map((p) => tr(getCategory(p.category)?.name))),
    ];

    return (
        <Link
            href={href}
            className="group relative flex h-full flex-col overflow-hidden rounded-[2rem] border border-border bg-card p-7 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_color-mix(in_oklch,var(--ambient)_60%,transparent)]"
            style={{ "--ambient": tint } as CSSProperties}
        >
            <div
                aria-hidden
                className="absolute -end-16 -top-16 size-56 rounded-full opacity-25 blur-3xl transition-opacity duration-700 group-hover:opacity-60"
                style={{ background: "var(--ambient)" }}
            />
            <div className="relative flex items-start justify-between">
                <span
                    className="grid size-14 place-items-center rounded-2xl text-2xl font-black"
                    style={{
                        background:
                            "color-mix(in oklch, var(--ambient) 22%, var(--surface))",
                    }}
                >
                    {name[0]}
                </span>
                <ArrowUpRight className="size-5 text-muted-foreground transition-all duration-500 group-hover:rotate-45 group-hover:text-primary rtl:-scale-x-100" />
            </div>
            <h2 className="relative mt-8 text-4xl font-black tracking-tight">
                {name}
            </h2>
            <p className="relative mt-2 text-muted-foreground">{tr(tagline)}</p>
            <p className="relative mt-3 text-xs text-muted-foreground">
                {categoryNames.join(" · ")}
            </p>

            <div className="relative mt-auto grid grid-cols-3 gap-2 pt-8">
                {products.slice(0, 3).map((product, index) => (
                    <div
                        key={product.id}
                        className="aspect-square rounded-2xl bg-surface p-2 transition-transform duration-500 group-hover:-translate-y-1.5"
                        style={{ transitionDelay: `${index * 70}ms` }}
                    >
                        <ProductArt
                            art={product.art}
                            color={getColor(product.variants[0].color).hex}
                            clear={
                                getColor(product.variants[0].color).family ===
                                "clear"
                            }
                        />
                    </div>
                ))}
            </div>
            <p className="relative mt-5 text-sm font-semibold">
                {t("common.productsCount", { count: products.length })}
            </p>
        </Link>
    );
}
