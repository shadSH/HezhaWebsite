import { Head, Link } from "@inertiajs/react";
import { AnimatePresence, motion } from "framer-motion";
import {
    BatteryCharging,
    Cable,
    ChevronRight,
    Droplets,
    Feather,
    Gem,
    Hand,
    Headphones,
    Info,
    Layers,
    Lightbulb,
    Link2,
    Magnet,
    Maximize,
    MoveDiagonal,
    Plug,
    Ruler,
    Share2,
    Shield,
    ShieldCheck,
    Sparkles,
    Sun,
    Wind,
    Wifi,
    Zap,
    type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { route } from "ziggy-js";
import { cn } from "@/lib/utils";
import ColorSwatches, { Swatch } from "../../components/ColorSwatches";
import ContactActions from "../../components/ContactActions";
import ProductArt from "../../components/ProductArt";
import ProductCard from "../../components/ProductCard";
import {
    ButtonLink,
    Price,
    ProductBadges,
    Reveal,
    SectionHeading,
    Stage,
    buttonClass,
} from "../../components/ui";
import { useLocale } from "../../hooks/useLocale";
import WebsiteLayout from "../../layouts/website-layout";
import {
    getBrand,
    getCategory,
    getColor,
    getProduct,
    productColors,
    relatedProducts,
} from "../../lib/catalog";
import { whatsappLink } from "../../lib/site";

const FEATURE_ICONS: Record<string, LucideIcon> = {
    quickRelease: Link2,
    sweatProof: Droplets,
    waterResistant: Droplets,
    breathable: Wind,
    adjustable: MoveDiagonal,
    handStitched: Hand,
    magneticClasp: Magnet,
    shockproof: Shield,
    raisedEdges: Layers,
    fullCoverage: Maximize,
    nineH: Gem,
    fastCharge: Zap,
    overheatProtection: ShieldCheck,
    portable: Feather,
    magsafe: Magnet,
    slimFit: Feather,
    antiYellowing: Sun,
    wirelessCompatible: Wifi,
    oleophobic: Sparkles,
    bubbleFree: Sparkles,
    gan: Zap,
    multiPort: Plug,
    braided: Cable,
    dataSync: Link2,
    passthrough: BatteryCharging,
    ledIndicator: Lightbulb,
    anc: Headphones,
    transparencyMode: Headphones,
    longBattery: BatteryCharging,
    wireless: Wifi,
    foreignObjectDetection: ShieldCheck,
    adjustableAngle: MoveDiagonal,
    aluminium: Gem,
};

export default function ProductPage({ slug }: { slug: string }) {
    const { t, tr, price } = useLocale();
    const product = getProduct(slug);

    const initialColor = () => {
        const fromUrl =
            typeof window !== "undefined"
                ? new URLSearchParams(window.location.search).get("color")
                : null;

        return (
            product?.variants.find((v) => v.color === fromUrl)?.color ??
            product?.variants[0].color ??
            ""
        );
    };

    const [colorId, setColorId] = useState(initialColor);
    const [copied, setCopied] = useState(false);

    useEffect(() => setColorId(initialColor()), [slug]); // eslint-disable-line react-hooks/exhaustive-deps

    useEffect(() => {
        if (!product) return;
        const next = `${window.location.pathname}?color=${colorId}`;
        window.history.replaceState(window.history.state, "", next);
    }, [colorId, product]);

    if (!product) {
        return <NotFound />;
    }

    const color = getColor(colorId);
    const colorsList = productColors(product);
    const variant = product.variants.find((v) => v.color === colorId)!;
    const brand = getBrand(product.brand);
    const category = getCategory(product.category);
    const related = relatedProducts(product, 4);
    const message = t("whatsapp.product", {
        product: tr(product.name),
        color: tr(color.name),
        price: price(product.price),
    });

    const share = async () => {
        const data = { title: tr(product.name), url: window.location.href };

        try {
            if (navigator.share) {
                await navigator.share(data);
            } else {
                await navigator.clipboard.writeText(data.url);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 2000);
            }
        } catch {
            // The visitor closed the share sheet.
        }
    };

    return (
        <WebsiteLayout floatingContact={false}>
            <Head title={tr(product.name)} />

            <section
                className="relative isolate pt-28 pb-16"
                style={
                    {
                        "--ambient": color.hex,
                        transition: "--ambient 1s ease",
                    } as CSSProperties
                }
            >
                <div
                    aria-hidden
                    className="absolute -top-1/3 start-[-10%] -z-10 size-[70vw] max-w-[820px] rounded-full opacity-35 blur-[130px] dark:opacity-25"
                    style={{ background: "var(--ambient)" }}
                />

                <div className="site-container">
                    {/* Breadcrumb */}
                    <nav
                        aria-label={t("product.breadcrumb")}
                        className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
                    >
                        <Link
                            href={route("website.products")}
                            className="hover:text-foreground"
                        >
                            {t("nav.shop")}
                        </Link>
                        <ChevronRight className="size-3.5 rtl:-scale-x-100" />
                        <Link
                            href={
                                route("website.products") +
                                `?category=${product.category}`
                            }
                            className="hover:text-foreground"
                        >
                            {tr(category?.name)}
                        </Link>
                        <ChevronRight className="size-3.5 rtl:-scale-x-100" />
                        <span aria-current="page" className="text-foreground">
                            {tr(product.name)}
                        </span>
                    </nav>

                    <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
                        {/* Stage */}
                        <div className="lg:sticky lg:top-24 lg:self-start">
                            <div className="relative overflow-hidden rounded-[2.5rem] border border-border bg-card">
                                <div
                                    aria-hidden
                                    className="bg-grid absolute inset-0 opacity-70 [mask-image:radial-gradient(circle_at_center,black,transparent_70%)]"
                                />
                                <ProductBadges
                                    product={product}
                                    className="absolute start-5 top-5 z-10"
                                />
                                <button
                                    type="button"
                                    onClick={share}
                                    className="absolute end-5 top-5 z-10 grid size-10 place-items-center rounded-full border border-border bg-background/70 backdrop-blur transition-colors hover:bg-secondary"
                                    aria-label={t("product.share")}
                                    title={
                                        copied
                                            ? t("product.copied")
                                            : t("product.share")
                                    }
                                >
                                    <Share2 className="size-4" />
                                </button>
                                <AnimatePresence>
                                    {copied && (
                                        <motion.span
                                            initial={{ opacity: 0, y: -6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            className="absolute end-16 top-6 z-10 rounded-full bg-foreground px-3 py-1 text-xs font-semibold text-background"
                                        >
                                            {t("product.copied")}
                                        </motion.span>
                                    )}
                                </AnimatePresence>

                                <Stage
                                    color={color.hex}
                                    className="aspect-square w-full p-[12%]"
                                >
                                    {variant.image ? (
                                        <img
                                            src={variant.image}
                                            alt={`${tr(product.name)} – ${tr(color.name)}`}
                                            className="mx-auto w-[82%] object-contain"
                                        />
                                    ) : (
                                        <motion.div
                                            key={product.slug}
                                            initial={{
                                                opacity: 0,
                                                scale: 0.9,
                                                rotate: -4,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                scale: 1,
                                                rotate: 0,
                                            }}
                                            transition={{
                                                duration: 0.9,
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                            className="mx-auto w-[82%]"
                                        >
                                            <ProductArt
                                                art={product.art}
                                                color={color.hex}
                                                clear={color.family === "clear"}
                                                className="drop-shadow-[0_40px_45px_rgb(0_0_0/0.3)]"
                                                title={`${tr(product.name)} – ${tr(color.name)}`}
                                            />
                                        </motion.div>
                                    )}
                                </Stage>

                                <div className="absolute inset-x-0 bottom-0 flex items-center justify-center p-5">
                                    <AnimatePresence mode="wait">
                                        <motion.span
                                            key={colorId}
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -8 }}
                                            className="rounded-full bg-background/70 px-4 py-1.5 text-sm font-medium backdrop-blur"
                                        >
                                            {tr(color.name)}
                                        </motion.span>
                                    </AnimatePresence>
                                </div>
                            </div>

                            {/* Color thumbnails */}
                            <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1">
                                {colorsList.map((c) => (
                                    <button
                                        key={c.id}
                                        type="button"
                                        onClick={() => setColorId(c.id)}
                                        aria-label={tr(c.name)}
                                        className={cn(
                                            "relative aspect-square w-20 shrink-0 overflow-hidden rounded-2xl border bg-card p-2 transition-all sm:w-24",
                                            c.id === colorId
                                                ? "border-foreground ring-2 ring-foreground/20"
                                                : "border-border opacity-70 hover:opacity-100",
                                        )}
                                        style={{
                                            background: `radial-gradient(circle at 50% 60%, color-mix(in oklch, ${c.hex} 25%, transparent), transparent 70%)`,
                                        }}
                                    >
                                        <ProductArt
                                            art={product.art}
                                            color={c.hex}
                                            clear={c.family === "clear"}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Details */}
                        <div>
                            <Reveal>
                                <div className="flex flex-wrap items-center gap-2 text-sm">
                                    {brand ? (
                                        <Link
                                            href={
                                                route("website.products") +
                                                `?brand=${brand.slug}`
                                            }
                                            className="rounded-full border border-border px-3 py-1 font-bold tracking-tight transition-colors hover:border-primary hover:text-primary"
                                        >
                                            {brand.name}
                                        </Link>
                                    ) : (
                                        <span className="rounded-full border border-dashed border-border px-3 py-1 text-muted-foreground">
                                            {t("brand.none")}
                                        </span>
                                    )}
                                    <span className="text-muted-foreground">
                                        {tr(category?.name)}
                                    </span>
                                </div>

                                <h1 className="mt-4 text-4xl leading-tight font-black tracking-tight text-balance sm:text-5xl">
                                    {tr(product.name)}
                                </h1>
                                <Price
                                    product={product}
                                    size="lg"
                                    className="mt-5"
                                />
                                <p className="mt-1.5 text-xs text-muted-foreground">
                                    {t("product.priceNote")}
                                </p>
                            </Reveal>

                            <Reveal
                                delay={0.05}
                                className="mt-8 rounded-3xl border border-border bg-card p-5 sm:p-6"
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <p className="text-sm">
                                        <span className="text-muted-foreground">
                                            {t("product.color")}:{" "}
                                        </span>
                                        <span className="font-semibold">
                                            {tr(color.name)}
                                        </span>
                                    </p>
                                    <span className="text-xs text-muted-foreground">
                                        {t("product.colorsCount", {
                                            count: colorsList.length,
                                        })}
                                    </span>
                                </div>
                                <ColorSwatches
                                    colors={colorsList}
                                    value={colorId}
                                    onChange={setColorId}
                                    unavailable={product.variants
                                        .filter((v) => !v.inStock)
                                        .map((v) => v.color)}
                                    size="lg"
                                    className="mt-4"
                                />
                                <p
                                    className={cn(
                                        "mt-5 flex items-center gap-2 text-sm font-medium",
                                        variant.inStock
                                            ? "text-success"
                                            : "text-muted-foreground",
                                    )}
                                >
                                    <span className="relative flex size-2.5">
                                        {variant.inStock && (
                                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                                        )}
                                        <span
                                            className={cn(
                                                "relative inline-flex size-2.5 rounded-full",
                                                variant.inStock
                                                    ? "bg-success"
                                                    : "bg-muted-foreground",
                                            )}
                                        />
                                    </span>
                                    {variant.inStock
                                        ? t("product.inStore")
                                        : t("product.outOfStock")}
                                </p>
                            </Reveal>

                            <Reveal delay={0.1} className="mt-6">
                                <p className="text-lg leading-relaxed text-muted-foreground">
                                    {tr(product.description)}
                                </p>
                            </Reveal>

                            <Reveal delay={0.12} className="mt-6">
                                <p className="text-sm font-semibold">
                                    {t("product.compatibility")}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                    {product.compatibility.map((item) => (
                                        <span
                                            key={item}
                                            dir="ltr"
                                            className="rounded-full bg-secondary px-3 py-1.5 text-sm"
                                        >
                                            {item}
                                        </span>
                                    ))}
                                </div>
                            </Reveal>

                            {/* How to buy */}
                            <Reveal
                                delay={0.15}
                                className="mt-8 overflow-hidden rounded-3xl bg-foreground p-6 text-background"
                            >
                                <p className="flex items-start gap-2.5 text-sm opacity-80">
                                    <Info className="mt-0.5 size-4 shrink-0" />
                                    {t("product.howToBuy")}
                                </p>
                                <ContactActions
                                    message={message}
                                    className="mt-5 [&>a:not(:first-child)]:border-background/20 [&>a:not(:first-child)]:bg-transparent [&>a:not(:first-child)]:text-background [&>a:not(:first-child)]:hover:bg-background/10"
                                />
                            </Reveal>

                            {/* Highlights */}
                            <Reveal delay={0.05} className="mt-10">
                                <h2 className="text-lg font-bold">
                                    {t("product.features")}
                                </h2>
                                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                                    {product.features.map((feature) => {
                                        const Icon =
                                            FEATURE_ICONS[feature] ?? Sparkles;

                                        return (
                                            <li
                                                key={feature}
                                                className="flex items-center gap-3 rounded-2xl border border-border p-3.5"
                                            >
                                                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                                                    <Icon className="size-4.5" />
                                                </span>
                                                <span className="text-sm font-medium">
                                                    {t(`feature.${feature}`)}
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </Reveal>

                            {/* Specs */}
                            <Reveal delay={0.05} className="mt-10">
                                <h2 className="text-lg font-bold">
                                    {t("product.specs")}
                                </h2>
                                <dl className="mt-4 divide-y divide-border rounded-2xl border border-border">
                                    {product.specs.map((spec) => (
                                        <div
                                            key={spec.label}
                                            className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm"
                                        >
                                            <dt className="flex items-center gap-2 text-muted-foreground">
                                                <Ruler className="size-3.5 opacity-60" />
                                                {t(`spec.${spec.label}`)}
                                            </dt>
                                            <dd className="text-end font-medium">
                                                {spec.translate ? (
                                                    t(`value.${spec.value}`)
                                                ) : (
                                                    <bdi>{spec.value}</bdi>
                                                )}
                                            </dd>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between gap-4 px-4 py-3.5 text-sm">
                                        <dt className="flex items-center gap-2 text-muted-foreground">
                                            <Ruler className="size-3.5 opacity-60" />
                                            {t("product.colors")}
                                        </dt>
                                        <dd className="flex -space-x-1.5 rtl:space-x-reverse">
                                            {colorsList.map((c) => (
                                                <Swatch
                                                    key={c.id}
                                                    color={c}
                                                    className="size-5 ring-2 ring-card"
                                                />
                                            ))}
                                        </dd>
                                    </div>
                                </dl>
                            </Reveal>
                        </div>
                    </div>
                </div>
            </section>

            {/* Related */}
            <section className="site-container py-12">
                <SectionHeading
                    eyebrow={t("product.relatedEyebrow")}
                    title={t("product.related")}
                    accent={t("product.relatedAccent")}
                />
                <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {related.map((item, index) => (
                        <Reveal key={item.id} delay={index * 0.06}>
                            <ProductCard product={item} />
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* Sticky bar on phones */}
            <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/85 p-3 backdrop-blur-xl lg:hidden">
                <div className="flex items-center gap-3">
                    <Swatch color={color} className="size-10 shrink-0" />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">
                            {tr(product.name)}
                        </p>
                        <p className="text-sm text-muted-foreground tabular-nums">
                            {price(product.price)}
                        </p>
                    </div>
                    <a
                        href={whatsappLink(message)}
                        target="_blank"
                        rel="noreferrer"
                        className={buttonClass("primary", "md")}
                    >
                        <FaWhatsapp />
                        {t("product.ask")}
                    </a>
                </div>
            </div>
            <div className="h-20 lg:hidden" />
        </WebsiteLayout>
    );
}

function NotFound() {
    const { t } = useLocale();

    return (
        <WebsiteLayout>
            <Head title={t("product.notFound")} />
            <section className="site-container flex min-h-[70vh] flex-col items-center justify-center pt-28 text-center">
                <div className="w-48">
                    <ProductArt
                        art={{ kind: "watch", band: "sport" }}
                        color="#8b9099"
                    />
                </div>
                <h1 className="mt-6 text-4xl font-black tracking-tight">
                    {t("product.notFound")}
                </h1>
                <p className="mt-3 max-w-md text-muted-foreground">
                    {t("product.notFoundText")}
                </p>
                <ButtonLink href={route("website.products")} className="mt-8">
                    {t("product.backToShop")}
                </ButtonLink>
            </section>
        </WebsiteLayout>
    );
}
