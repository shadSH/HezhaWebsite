import { Head, Link } from "@inertiajs/react";
import {
    AnimatePresence,
    motion,
    useMotionValue,
    useSpring,
    useTransform,
} from "framer-motion";
import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    BadgeCheck,
    Eye,
    MapPin,
    ShieldCheck,
    Sparkles,
    Tag,
} from "lucide-react";
import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type PointerEvent,
} from "react";
import { route } from "ziggy-js";
import { cn } from "@/lib/utils";
import { Swatch } from "../../components/ColorSwatches";
import ColorSwatches from "../../components/ColorSwatches";
import ProductArt from "../../components/ProductArt";
import ProductCard from "../../components/ProductCard";
import {
    ArrowLink,
    ButtonLink,
    Eyebrow,
    Reveal,
    SectionHeading,
    Stage,
    Title,
} from "../../components/ui";
import {
    brands,
    categories,
    colorFamilies,
    colors,
    products,
} from "../../data/catalog";
import { useIsDark } from "../../hooks/useIsDark";
import { useLocale } from "../../hooks/useLocale";
import VisitBanner from "../../components/VisitBanner";
import WebsiteLayout from "../../layouts/website-layout";
import {
    availableFamilies,
    getColor,
    newestProducts,
    productColors,
    productsInCategory,
    productsOfBrand,
    variantInFamily,
} from "../../lib/catalog";
import { readableOn } from "../../lib/color";
import type { ColorFamily } from "../../types/catalog";

export default function Index() {
    const { t } = useLocale();

    return (
        <WebsiteLayout>
            <Head title={t("home.metaTitle")} />
            <Hero />
            <Marquee />
            <Worlds />
            <Categories />
            <ShopByColor />
            <NewArrivals />
            <BrandsSection />
            <Services />
            <VisitBanner />
        </WebsiteLayout>
    );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function Hero() {
    const { t, tr, price } = useLocale();
    const hero = products[0];
    const heroColors = productColors(hero);
    const [colorId, setColorId] = useState(heroColors[0].id);
    const [touched, setTouched] = useState(false);
    const color = getColor(colorId);
    const isDark = useIsDark();
    const accentText = readableOn(color.hex, isDark);

    // Cycle through the colors until the visitor picks one.
    useEffect(() => {
        if (touched) return;

        const timer = window.setInterval(() => {
            setColorId((current) => {
                const index = heroColors.findIndex((c) => c.id === current);

                return heroColors[(index + 1) % heroColors.length].id;
            });
        }, 3200);

        return () => window.clearInterval(timer);
    }, [touched, heroColors]);

    // Tilt the product toward the pointer.
    const stageRef = useRef<HTMLDivElement>(null);
    const px = useMotionValue(0);
    const py = useMotionValue(0);
    const rotateY = useSpring(useTransform(px, [-1, 1], [-14, 14]), {
        stiffness: 120,
        damping: 18,
    });
    const rotateX = useSpring(useTransform(py, [-1, 1], [10, -10]), {
        stiffness: 120,
        damping: 18,
    });
    const shiftX = useSpring(useTransform(px, [-1, 1], [-18, 18]), {
        stiffness: 80,
        damping: 20,
    });

    const onPointerMove = (event: PointerEvent) => {
        const box = stageRef.current?.getBoundingClientRect();
        if (!box) return;
        px.set(((event.clientX - box.left) / box.width) * 2 - 1);
        py.set(((event.clientY - box.top) / box.height) * 2 - 1);
    };

    const stats = [
        { value: `${products.length}+`, label: t("home.stats.products") },
        { value: `${brands.length + 1}`, label: t("home.stats.brands") },
        { value: `${colors.length}`, label: t("home.stats.colors") },
    ];

    return (
        <section
            className="relative isolate overflow-hidden pt-28 pb-16 lg:min-h-[100svh] lg:pt-32"
            style={
                {
                    "--ambient": color.hex,
                    transition: "--ambient 1.2s ease",
                } as CSSProperties
            }
        >
            {/* Room lighting in the selected color */}
            <div
                aria-hidden
                className="bg-grid absolute inset-0 -z-20 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
            />
            <div
                aria-hidden
                className="absolute -top-1/4 end-[-10%] -z-10 size-[70vw] max-w-[900px] rounded-full opacity-40 blur-[120px] dark:opacity-35"
                style={{ background: "var(--ambient)" }}
            />
            <div
                aria-hidden
                className="absolute bottom-[-30%] start-[-15%] -z-10 size-[45vw] max-w-[600px] rounded-full bg-primary opacity-20 blur-[120px]"
            />

            <div className="site-container grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-6">
                <div className="relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background/60 py-1.5 ps-1.5 pe-4 text-xs font-medium backdrop-blur">
                            <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-bold text-primary-foreground">
                                {t("badge.new")}
                            </span>
                            {t("home.hero.badge")}
                        </span>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.9,
                            delay: 0.1,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        className="mt-6 text-5xl leading-[0.95] font-black tracking-tight text-balance sm:text-7xl xl:text-[6.5rem] rtl:leading-[1.25]"
                    >
                        {t("home.hero.title")}{" "}
                        <span className="relative inline-block font-serif font-normal italic rtl:not-italic">
                            <span
                                className="relative z-10 transition-colors duration-1000"
                                style={{ color: accentText }}
                            >
                                {t("home.hero.accent")}
                            </span>
                            <svg
                                aria-hidden
                                viewBox="0 0 300 20"
                                className="absolute inset-x-0 -bottom-1 h-4 w-full"
                                preserveAspectRatio="none"
                            >
                                <motion.path
                                    d="M4 14 C 80 4, 200 4, 296 12"
                                    fill="none"
                                    stroke={accentText}
                                    strokeWidth="6"
                                    style={{ transition: "stroke 1s ease" }}
                                    strokeLinecap="round"
                                    initial={{ pathLength: 0 }}
                                    animate={{ pathLength: 1 }}
                                    transition={{
                                        duration: 1.2,
                                        delay: 0.8,
                                        ease: "easeInOut",
                                    }}
                                />
                            </svg>
                        </span>
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.25 }}
                        className="mt-7 max-w-xl text-lg text-muted-foreground sm:text-xl"
                    >
                        {t("home.hero.subtitle")}
                    </motion.p>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.35 }}
                        className="mt-9 flex flex-wrap gap-3"
                    >
                        <ButtonLink href={route("website.products")} size="lg">
                            {t("home.hero.cta")}
                            <ArrowRight className="rtl:-scale-x-100" />
                        </ButtonLink>
                        <ButtonLink
                            href={route("website.contact")}
                            variant="outline"
                            size="lg"
                        >
                            <MapPin />
                            {t("home.hero.visit")}
                        </ButtonLink>
                    </motion.div>

                    <motion.dl
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 1, delay: 0.6 }}
                        className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6"
                    >
                        {stats.map((stat) => (
                            <div key={stat.label}>
                                <dt className="sr-only">{stat.label}</dt>
                                <dd className="text-3xl font-black tracking-tight tabular-nums">
                                    <bdi dir="ltr">{stat.value}</bdi>
                                </dd>
                                <dd className="mt-1 text-xs text-muted-foreground">
                                    {stat.label}
                                </dd>
                            </div>
                        ))}
                    </motion.dl>
                </div>

                {/* Product stage */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 1.1,
                        delay: 0.15,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative"
                >
                    <div
                        ref={stageRef}
                        onPointerMove={onPointerMove}
                        onPointerLeave={() => {
                            px.set(0);
                            py.set(0);
                        }}
                        className="relative mx-auto aspect-square w-full max-w-[560px] [perspective:1200px]"
                    >
                        {/* Orbit of colors */}
                        <div
                            aria-hidden
                            className="absolute inset-[4%] animate-spin-slow rounded-full border border-dashed border-foreground/15"
                        >
                            {heroColors.map((c, index) => {
                                const angle =
                                    (index / heroColors.length) * Math.PI * 2;

                                return (
                                    <span
                                        key={c.id}
                                        className={cn(
                                            "absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500",
                                            c.id === colorId
                                                ? "scale-150 ring-2 ring-foreground/60 ring-offset-2 ring-offset-background"
                                                : "opacity-70",
                                        )}
                                        style={{
                                            left: `${50 + 50 * Math.cos(angle)}%`,
                                            top: `${50 + 50 * Math.sin(angle)}%`,
                                            background: c.hex,
                                        }}
                                    />
                                );
                            })}
                        </div>
                        <div
                            aria-hidden
                            className="absolute inset-[17%] rounded-full border border-foreground/10"
                        />

                        <Stage
                            color={color.hex}
                            className="absolute inset-[8%]"
                            float={false}
                        >
                            <motion.div
                                style={{ rotateX, rotateY, x: shiftX }}
                                className="mx-auto w-[78%] [transform-style:preserve-3d]"
                            >
                                <div className="animate-float">
                                    <ProductArt
                                        art={hero.art}
                                        color={color.hex}
                                        className="drop-shadow-[0_40px_50px_rgb(0_0_0/0.35)]"
                                        title={`${tr(hero.name)} – ${tr(color.name)}`}
                                    />
                                </div>
                            </motion.div>
                        </Stage>

                        {/* Floating info chips */}
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.9, duration: 0.7 }}
                            className="absolute start-0 top-[14%] hidden sm:block"
                        >
                            <Link
                                href={
                                    route("website.products.show", {
                                        slug: hero.slug,
                                    }) + `?color=${colorId}`
                                }
                                className="flex items-center gap-3 rounded-2xl border border-border bg-background/70 p-2.5 pe-4 shadow-xl backdrop-blur-xl transition-transform hover:-translate-y-0.5"
                            >
                                <Swatch
                                    color={color}
                                    className="size-9 transition-colors"
                                />
                                <span>
                                    <AnimatePresence mode="wait">
                                        <motion.span
                                            key={colorId}
                                            initial={{ opacity: 0, y: 6 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -6 }}
                                            className="block text-sm font-semibold"
                                        >
                                            {tr(color.name)}
                                        </motion.span>
                                    </AnimatePresence>
                                    <span className="block text-xs text-muted-foreground">
                                        {tr(hero.name)} ·{" "}
                                        <span className="tabular-nums">
                                            {price(hero.price)}
                                        </span>
                                    </span>
                                </span>
                            </Link>
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1.1, duration: 0.7 }}
                            className="absolute end-0 bottom-[18%] hidden items-center gap-2.5 rounded-2xl border border-border bg-background/70 px-4 py-3 shadow-xl backdrop-blur-xl sm:flex"
                        >
                            <span className="relative flex size-2.5">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                                <span className="relative inline-flex size-2.5 rounded-full bg-success" />
                            </span>
                            <span className="text-sm font-semibold">
                                {t("home.hero.inStore", {
                                    count: heroColors.length,
                                })}
                            </span>
                        </motion.div>
                    </div>

                    <div className="mt-2 flex flex-col items-center gap-3">
                        <span className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase rtl:tracking-normal">
                            {t("home.hero.tryColor")}
                        </span>
                        <ColorSwatches
                            colors={heroColors}
                            value={colorId}
                            onChange={(id) => {
                                setTouched(true);
                                setColorId(id);
                            }}
                            size="md"
                            className="justify-center gap-1.5 sm:gap-2"
                        />
                    </div>
                </motion.div>
            </div>

            <a
                href="#worlds"
                aria-label={t("home.hero.scroll")}
                className="absolute start-1/2 bottom-6 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs text-muted-foreground lg:flex rtl:translate-x-1/2"
            >
                <span className="grid h-10 w-6 justify-center rounded-full border border-border pt-2">
                    <motion.span
                        className="block size-1.5 rounded-full bg-foreground"
                        animate={{ y: [0, 12, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                    />
                </span>
                <ArrowDown className="size-3 opacity-0" />
            </a>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Marquee                                                             */
/* ------------------------------------------------------------------ */

function Marquee() {
    const { tr, t } = useLocale();
    const items = [
        ...brands.map((b) => ({ key: b.slug, text: b.name, brand: true })),
        ...categories
            .slice(0, 6)
            .map((c) => ({ key: c.slug, text: tr(c.name), brand: false })),
        { key: "none", text: t("brand.unbrandedChecked"), brand: false },
    ];

    return (
        <section
            aria-label={t("home.marquee")}
            className="border-y border-border bg-surface py-6"
        >
            <div className="mask-fade-x overflow-hidden" dir="ltr">
                <div className="flex w-max animate-marquee gap-12 [--marquee-duration:55s] [--marquee-gap:3rem] hover:[animation-play-state:paused]">
                    {[0, 1].map((copy) => (
                        <div
                            key={copy}
                            aria-hidden={copy === 1}
                            className="flex shrink-0 items-center gap-12"
                        >
                            {items.map((item) => (
                                <span
                                    key={item.key}
                                    className="flex items-center gap-12"
                                >
                                    <span
                                        className={cn(
                                            "text-2xl whitespace-nowrap sm:text-3xl",
                                            item.brand
                                                ? "font-black tracking-tight"
                                                : "font-serif text-muted-foreground italic",
                                        )}
                                    >
                                        {item.text}
                                    </span>
                                    <Sparkles className="size-4 text-primary" />
                                </span>
                            ))}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Two worlds                                                          */
/* ------------------------------------------------------------------ */

function Worlds() {
    const { t } = useLocale();
    const watchCount = products.filter((p) => p.world === "watch").length;
    const phoneCount = products.filter((p) => p.world === "phone").length;

    return (
        <section id="worlds" className="site-container scroll-mt-24 py-24">
            <SectionHeading
                eyebrow={t("home.worlds.eyebrow")}
                title={t("home.worlds.title")}
                accent={t("home.worlds.accent")}
                description={t("home.worlds.description")}
            />

            <div className="mt-12 grid gap-5 lg:grid-cols-2">
                <WorldPanel
                    href={route("website.products") + "?world=watch"}
                    title={t("home.worlds.watch")}
                    text={t("home.worlds.watchText")}
                    count={t("common.productsCount", { count: watchCount })}
                    tint="#ff6a2b"
                    items={[
                        {
                            art: { kind: "watch", band: "leather" },
                            color: "#b0622b",
                            className:
                                "start-[4%] top-[18%] w-[42%] -rotate-12",
                            hover: { x: -18, rotate: -16 },
                        },
                        {
                            art: { kind: "watch", band: "loop" },
                            color: "#24345c",
                            className: "end-[4%] top-[14%] w-[42%] rotate-12",
                            hover: { x: 18, rotate: 16 },
                        },
                        {
                            art: { kind: "watch", band: "sport" },
                            color: "#ff6a2b",
                            className:
                                "start-1/2 top-[6%] w-[50%] -translate-x-1/2 rtl:translate-x-1/2",
                            hover: { y: -14, scale: 1.04 },
                        },
                    ]}
                />
                <WorldPanel
                    href={route("website.products") + "?world=phone"}
                    title={t("home.worlds.phone")}
                    text={t("home.worlds.phoneText")}
                    count={t("common.productsCount", { count: phoneCount })}
                    tint="#7b5cd6"
                    items={[
                        {
                            art: { kind: "earbuds" },
                            color: "#f4f4f2",
                            className: "start-[2%] top-[30%] w-[38%] -rotate-6",
                            hover: { x: -16, rotate: -10 },
                        },
                        {
                            art: { kind: "charger", label: "65W" },
                            color: "#161618",
                            className: "end-[2%] top-[30%] w-[36%] rotate-6",
                            hover: { x: 16, rotate: 10 },
                        },
                        {
                            art: { kind: "phone-case", magsafe: true },
                            color: "#c4b5ef",
                            className:
                                "start-1/2 top-[4%] w-[52%] -translate-x-1/2 rtl:translate-x-1/2",
                            hover: { y: -14, scale: 1.04 },
                        },
                    ]}
                />
            </div>
        </section>
    );
}

type WorldItem = {
    art: Parameters<typeof ProductArt>[0]["art"];
    color: string;
    className: string;
    hover: Record<string, number>;
};

function WorldPanel({
    href,
    title,
    text,
    count,
    tint,
    items,
}: {
    href: string;
    title: string;
    text: string;
    count: string;
    tint: string;
    items: WorldItem[];
}) {
    return (
        <Reveal>
            <motion.div
                initial="rest"
                whileHover="hover"
                animate="rest"
                className="h-full"
            >
                <Link
                    href={href}
                    className="group relative block aspect-[4/4.3] overflow-hidden rounded-[2rem] border border-border bg-card sm:aspect-[4/3.4]"
                    style={{ "--ambient": tint } as CSSProperties}
                >
                    <div
                        aria-hidden
                        className="absolute inset-0 transition-opacity duration-700"
                        style={{
                            background:
                                "radial-gradient(circle at 50% 40%, color-mix(in oklch, var(--ambient) 38%, transparent), transparent 60%), linear-gradient(to bottom, var(--surface), var(--card))",
                        }}
                    />
                    <div
                        aria-hidden
                        className="bg-grid absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
                    />

                    <div className="absolute inset-x-0 top-0 h-[72%]">
                        {items.map((item, index) => (
                            <motion.div
                                key={index}
                                className={cn("absolute", item.className)}
                                variants={{
                                    rest: { x: 0, y: 0, rotate: 0, scale: 1 },
                                    hover: item.hover,
                                }}
                                transition={{
                                    type: "spring",
                                    stiffness: 160,
                                    damping: 18,
                                }}
                            >
                                <ProductArt
                                    art={item.art}
                                    color={item.color}
                                    className="drop-shadow-[0_25px_30px_rgb(0_0_0/0.3)]"
                                />
                            </motion.div>
                        ))}
                    </div>

                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-8">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase rtl:tracking-normal">
                                {count}
                            </p>
                            <h3 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                                {title}
                            </h3>
                            <p className="mt-2 max-w-sm text-sm text-muted-foreground sm:text-base">
                                {text}
                            </p>
                        </div>
                        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-foreground text-background transition-all duration-500 group-hover:bg-primary group-hover:text-primary-foreground">
                            <ArrowRight className="size-5 transition-transform duration-500 group-hover:-rotate-45 rtl:-scale-x-100 rtl:group-hover:rotate-45" />
                        </span>
                    </div>
                </Link>
            </motion.div>
        </Reveal>
    );
}

/* ------------------------------------------------------------------ */
/* Categories bento                                                    */
/* ------------------------------------------------------------------ */

function Categories() {
    const { t, tr } = useLocale();
    const big = ["watch-bands", "phone-cases"];

    return (
        <section className="site-container py-12">
            <SectionHeading
                eyebrow={t("home.categories.eyebrow")}
                title={t("home.categories.title")}
                accent={t("home.categories.accent")}
                action={
                    <ArrowLink href={route("website.products")}>
                        {t("common.viewAll")}
                    </ArrowLink>
                }
            />

            <div className="mt-10 grid auto-rows-[180px] grid-cols-2 gap-4 sm:auto-rows-[200px] md:grid-cols-4">
                {categories.map((category, index) => {
                    const isBig = big.includes(category.slug);
                    const count = productsInCategory(category.slug).length;

                    return (
                        <Reveal
                            key={category.slug}
                            delay={(index % 4) * 0.06}
                            className={cn(isBig && "col-span-2 row-span-2")}
                        >
                            <Link
                                href={
                                    route("website.products") +
                                    `?category=${category.slug}`
                                }
                                className="group relative flex h-full overflow-hidden rounded-3xl border border-border bg-card p-5 transition-all duration-500 hover:-translate-y-1 hover:border-transparent hover:shadow-[0_25px_50px_-25px_color-mix(in_oklch,var(--ambient)_60%,transparent)]"
                                style={
                                    {
                                        "--ambient": category.tint,
                                    } as CSSProperties
                                }
                            >
                                <div
                                    aria-hidden
                                    className="absolute inset-0 opacity-70 transition-opacity duration-500 group-hover:opacity-100"
                                    style={{
                                        background:
                                            "radial-gradient(circle at 75% 60%, color-mix(in oklch, var(--ambient) 30%, transparent), transparent 60%)",
                                    }}
                                />
                                <div
                                    className={cn(
                                        "absolute transition-transform duration-700 ease-out group-hover:scale-110 group-hover:-rotate-3",
                                        isBig
                                            ? "end-[-4%] bottom-[-4%] w-[72%]"
                                            : "end-[-8%] bottom-[-10%] w-[62%]",
                                    )}
                                >
                                    <ProductArt
                                        art={category.art}
                                        color={category.tint}
                                        className="drop-shadow-[0_20px_25px_rgb(0_0_0/0.25)]"
                                    />
                                </div>
                                <div className="relative flex flex-col">
                                    <span className="text-xs text-muted-foreground tabular-nums">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <h3
                                        className={cn(
                                            "mt-1 font-bold tracking-tight",
                                            isBig
                                                ? "text-3xl sm:text-4xl"
                                                : "text-lg",
                                        )}
                                    >
                                        {tr(category.name)}
                                    </h3>
                                    {isBig && (
                                        <p className="mt-2 max-w-[16rem] text-sm text-muted-foreground">
                                            {tr(category.blurb)}
                                        </p>
                                    )}
                                    <span className="mt-auto inline-flex w-fit items-center gap-1 rounded-full bg-background/70 px-2.5 py-1 text-xs font-medium backdrop-blur">
                                        {t("common.productsCount", { count })}
                                    </span>
                                </div>
                            </Link>
                        </Reveal>
                    );
                })}
                <Reveal className="md:col-span-3">
                    <Link
                        href={route("website.products")}
                        className="group relative flex h-full items-end justify-between gap-4 overflow-hidden rounded-3xl bg-foreground p-5 text-background sm:p-7"
                    >
                        <div
                            aria-hidden
                            className="absolute -end-16 -top-24 size-72 rounded-full bg-primary/40 blur-3xl transition-transform duration-700 group-hover:scale-125"
                        />
                        <span className="relative">
                            <span className="block text-xs opacity-60">
                                {t("common.productsCount", {
                                    count: products.length,
                                })}
                            </span>
                            <span className="mt-1 block text-xl font-bold tracking-tight sm:text-3xl">
                                {t("home.categories.all")}
                            </span>
                        </span>
                        <span className="relative grid size-12 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform duration-500 group-hover:-rotate-45 rtl:group-hover:rotate-45">
                            <ArrowRight className="size-5 rtl:-scale-x-100" />
                        </span>
                    </Link>
                </Reveal>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Shop by color                                                       */
/* ------------------------------------------------------------------ */

function ShopByColor() {
    const { t } = useLocale();
    const families = availableFamilies();
    const [family, setFamily] = useState<ColorFamily>("orange");
    const familyHex =
        colorFamilies.find((f) => f.id === family)?.hex ?? "#ff6a2b";

    const matches = useMemo(
        () =>
            products
                .filter((p) =>
                    p.variants.some((v) => getColor(v.color).family === family),
                )
                .slice(0, 8),
        [family],
    );

    return (
        <section
            className="relative isolate my-16 overflow-hidden py-24"
            style={
                {
                    "--ambient": familyHex,
                    transition: "--ambient 1s ease",
                } as CSSProperties
            }
        >
            <div aria-hidden className="absolute inset-0 -z-10 bg-surface" />
            <div
                aria-hidden
                className="absolute start-1/2 top-0 -z-10 h-[520px] w-[120%] -translate-x-1/2 rounded-[50%] opacity-40 blur-[100px] dark:opacity-30 rtl:translate-x-1/2"
                style={{ background: "var(--ambient)" }}
            />

            <div className="site-container">
                <SectionHeading
                    align="center"
                    eyebrow={t("home.color.eyebrow")}
                    title={t("home.color.title")}
                    accent={t("home.color.accent")}
                    description={t("home.color.description")}
                />

                <Reveal className="mt-10">
                    <div
                        role="radiogroup"
                        aria-label={t("home.color.title")}
                        className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
                    >
                        {families.map((id) => {
                            const hex = colorFamilies.find(
                                (f) => f.id === id,
                            )!.hex;
                            const selected = family === id;

                            return (
                                <button
                                    key={id}
                                    type="button"
                                    role="radio"
                                    aria-checked={selected}
                                    onClick={() => setFamily(id)}
                                    className={cn(
                                        "flex shrink-0 items-center gap-2 rounded-full border py-1.5 ps-1.5 pe-3.5 text-sm font-medium transition-all duration-300",
                                        selected
                                            ? "border-foreground bg-foreground text-background"
                                            : "border-border bg-background/60 backdrop-blur hover:border-foreground/40",
                                    )}
                                >
                                    <span
                                        className="size-7 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
                                        style={{
                                            background:
                                                id === "clear"
                                                    ? "repeating-conic-gradient(#d7dde2 0% 25%, #fff 0% 50%) 50% / 8px 8px"
                                                    : `radial-gradient(circle at 30% 30%, color-mix(in oklch, ${hex}, white 30%), ${hex} 60%)`,
                                        }}
                                    />
                                    {t(`family.${id}`)}
                                </button>
                            );
                        })}
                    </div>
                </Reveal>

                <motion.div
                    layout
                    className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
                >
                    <AnimatePresence mode="popLayout">
                        {matches.map((product) => (
                            <motion.div
                                key={product.id}
                                layout
                                initial={{ opacity: 0, scale: 0.94 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.94 }}
                                transition={{ duration: 0.4 }}
                            >
                                <ProductCard
                                    product={product}
                                    initialColor={
                                        variantInFamily(product, family).color
                                    }
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>

                <div className="mt-10 text-center">
                    <ButtonLink
                        href={route("website.products") + `?color=${family}`}
                        variant="inverse"
                    >
                        {t("home.color.seeAll", {
                            color: t(`family.${family}`),
                        })}
                        <ArrowRight className="rtl:-scale-x-100" />
                    </ButtonLink>
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* New arrivals shelf                                                  */
/* ------------------------------------------------------------------ */

/** Lines the shelf up with the page container while letting it run to the screen edge. */
const SHELF_GUTTER = "max(1rem, calc((100vw - 84rem) / 2 + 2rem))";

function NewArrivals() {
    const { t, isRtl } = useLocale();
    const shelf = useRef<HTMLDivElement>(null);
    const items = newestProducts(10);

    const scroll = (direction: 1 | -1) => {
        const el = shelf.current;
        if (!el) return;
        const step = el.clientWidth * 0.8 * direction * (isRtl ? -1 : 1);
        el.scrollBy({ left: step, behavior: "smooth" });
    };

    return (
        <section className="py-12">
            <div className="site-container">
                <SectionHeading
                    eyebrow={t("home.new.eyebrow")}
                    title={t("home.new.title")}
                    accent={t("home.new.accent")}
                    action={
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => scroll(-1)}
                                aria-label={t("common.previous")}
                                className="grid size-11 place-items-center rounded-full border border-border transition-colors hover:bg-secondary"
                            >
                                <ArrowLeft className="size-4 rtl:-scale-x-100" />
                            </button>
                            <button
                                type="button"
                                onClick={() => scroll(1)}
                                aria-label={t("common.next")}
                                className="grid size-11 place-items-center rounded-full border border-border transition-colors hover:bg-secondary"
                            >
                                <ArrowRight className="size-4 rtl:-scale-x-100" />
                            </button>
                        </div>
                    }
                />
            </div>

            <div
                ref={shelf}
                className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-6"
                style={{
                    paddingInline: SHELF_GUTTER,
                    scrollPaddingInline: SHELF_GUTTER,
                }}
            >
                {items.map((product, index) => (
                    <Reveal
                        key={product.id}
                        delay={Math.min(index, 4) * 0.06}
                        className="w-[72%] shrink-0 snap-start sm:w-[42%] lg:w-[23%]"
                    >
                        <ProductCard product={product} variant="shelf" />
                    </Reveal>
                ))}
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Brands                                                              */
/* ------------------------------------------------------------------ */

function BrandsSection() {
    const { t, tr } = useLocale();
    const unbranded = productsOfBrand(null).length;

    return (
        <section className="site-container py-24">
            <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.2fr]">
                <Reveal>
                    <Eyebrow>{t("home.brands.eyebrow")}</Eyebrow>
                    <Title
                        accent={t("home.brands.accent")}
                        className="mt-4 text-4xl sm:text-5xl"
                    >
                        {t("home.brands.title")}
                    </Title>
                    <p className="mt-5 max-w-lg text-lg text-muted-foreground">
                        {t("home.brands.description")}
                    </p>
                    <ul className="mt-8 space-y-3">
                        {[
                            t("home.brands.point1"),
                            t("home.brands.point2"),
                            t("home.brands.point3"),
                        ].map((point) => (
                            <li key={point} className="flex items-start gap-3">
                                <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" />
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                    <ArrowLink href={route("website.brands")} className="mt-8">
                        {t("home.brands.cta")}
                    </ArrowLink>
                </Reveal>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {brands.map((brand, index) => (
                        <Reveal key={brand.slug} delay={index * 0.05}>
                            <Link
                                href={
                                    route("website.products") +
                                    `?brand=${brand.slug}`
                                }
                                className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-5 transition-all duration-500 hover:-translate-y-1"
                                style={
                                    { "--ambient": brand.tint } as CSSProperties
                                }
                            >
                                <span
                                    aria-hidden
                                    className="absolute -end-10 -top-10 size-32 rounded-full opacity-30 blur-2xl transition-opacity duration-500 group-hover:opacity-70"
                                    style={{ background: "var(--ambient)" }}
                                />
                                <span className="relative text-2xl font-black tracking-tight">
                                    {brand.name}
                                </span>
                                <span className="relative text-xs text-muted-foreground">
                                    {tr(brand.tagline)}
                                </span>
                            </Link>
                        </Reveal>
                    ))}
                    <Reveal delay={0.3} className="col-span-2 sm:col-span-3">
                        <Link
                            href={route("website.products") + "?brand=none"}
                            className="group flex items-center justify-between gap-4 rounded-3xl border border-dashed border-foreground/25 p-5 transition-colors hover:border-primary"
                        >
                            <span>
                                <span className="block text-lg font-bold">
                                    {t("brand.none")}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                    {t("home.brands.unbranded", {
                                        count: unbranded,
                                    })}
                                </span>
                            </span>
                            <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
                        </Link>
                    </Reveal>
                </div>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

function Services() {
    const { t } = useLocale();
    const items = [
        {
            icon: Eye,
            title: t("home.services.see"),
            text: t("home.services.seeText"),
        },
        {
            icon: Sparkles,
            title: t("home.services.fit"),
            text: t("home.services.fitText"),
        },
        {
            icon: ShieldCheck,
            title: t("home.services.tested"),
            text: t("home.services.testedText"),
        },
        {
            icon: Tag,
            title: t("home.services.prices"),
            text: t("home.services.pricesText"),
        },
    ];

    return (
        <section className="site-container py-12">
            <div className="grid overflow-hidden rounded-[2rem] border border-border bg-card sm:grid-cols-2 lg:grid-cols-4">
                {items.map(({ icon: Icon, title, text }, index) => (
                    <Reveal
                        key={title}
                        delay={index * 0.08}
                        className={cn(
                            "group relative p-8",
                            index > 0 && "border-t border-border sm:border-t-0",
                            index % 2 === 1 && "sm:border-s",
                            index === 2 &&
                                "sm:border-t lg:border-t-0 lg:border-s",
                            index === 3 && "sm:border-t lg:border-t-0",
                        )}
                    >
                        <span className="grid size-12 place-items-center rounded-2xl bg-accent text-accent-foreground transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                            <Icon className="size-5" />
                        </span>
                        <h3 className="mt-6 text-lg font-bold">{title}</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {text}
                        </p>
                    </Reveal>
                ))}
            </div>
        </section>
    );
}
