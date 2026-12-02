import { Head } from "@inertiajs/react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Eye, HeartHandshake, Palette, ShieldCheck } from "lucide-react";
import { useRef } from "react";
import ProductArt from "../../components/ProductArt";
import { Eyebrow, Reveal, SectionHeading, Title } from "../../components/ui";
import VisitBanner from "../../components/VisitBanner";
import { brands, categories, colors, products } from "../../data/catalog";
import { useLocale } from "../../hooks/useLocale";
import WebsiteLayout from "../../layouts/website-layout";

export default function About() {
    const { t } = useLocale();
    const collage = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: collage,
        offset: ["start end", "end start"],
    });
    const up = useTransform(scrollYProgress, [0, 1], [60, -60]);
    const down = useTransform(scrollYProgress, [0, 1], [-40, 40]);

    const values = [
        {
            icon: Eye,
            title: t("about.values.see"),
            text: t("about.values.seeText"),
        },
        {
            icon: Palette,
            title: t("about.values.color"),
            text: t("about.values.colorText"),
        },
        {
            icon: ShieldCheck,
            title: t("about.values.honest"),
            text: t("about.values.honestText"),
        },
        {
            icon: HeartHandshake,
            title: t("about.values.help"),
            text: t("about.values.helpText"),
        },
    ];

    const numbers = [
        { value: products.length, label: t("home.stats.products") },
        { value: categories.length, label: t("about.numbers.categories") },
        { value: brands.length + 1, label: t("home.stats.brands") },
        { value: colors.length, label: t("home.stats.colors") },
    ];

    return (
        <WebsiteLayout>
            <Head title={t("about.metaTitle")} />

            <section className="relative isolate overflow-hidden pt-36 pb-20">
                <div
                    aria-hidden
                    className="bg-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]"
                />
                <div
                    aria-hidden
                    className="absolute -top-32 end-[10%] -z-10 size-[480px] rounded-full bg-primary/25 blur-[120px]"
                />
                <div className="site-container">
                    <Eyebrow>{t("about.eyebrow")}</Eyebrow>
                    <Reveal>
                        <Title
                            as="h1"
                            accent={t("about.accent")}
                            className="mt-6 max-w-5xl text-5xl leading-[1.02] sm:text-7xl lg:text-8xl rtl:leading-[1.3]"
                        >
                            {t("about.title")}
                        </Title>
                    </Reveal>
                    <Reveal delay={0.1}>
                        <p className="mt-8 max-w-2xl text-xl text-muted-foreground">
                            {t("about.intro")}
                        </p>
                    </Reveal>
                </div>
            </section>

            {/* Story + collage */}
            <section className="site-container grid items-center gap-14 py-12 lg:grid-cols-2">
                <div
                    ref={collage}
                    className="relative aspect-square overflow-hidden rounded-[2.5rem] border border-border bg-surface"
                >
                    <div
                        aria-hidden
                        className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,color-mix(in_oklch,var(--primary)_30%,transparent),transparent_60%)]"
                    />
                    <motion.div
                        style={{ y: up }}
                        className="absolute start-[6%] top-[8%] w-[46%] -rotate-12"
                    >
                        <ProductArt
                            art={{ kind: "watch", band: "leather" }}
                            color="#b0622b"
                            className="drop-shadow-2xl"
                        />
                    </motion.div>
                    <motion.div
                        style={{ y: down }}
                        className="absolute end-[4%] top-[4%] w-[40%] rotate-6"
                    >
                        <ProductArt
                            art={{ kind: "phone-case", magsafe: true }}
                            color="#9fe0c4"
                            className="drop-shadow-2xl"
                        />
                    </motion.div>
                    <motion.div
                        style={{ y: down }}
                        className="absolute start-[10%] bottom-[4%] w-[36%]"
                    >
                        <ProductArt
                            art={{ kind: "earbuds" }}
                            color="#f4f4f2"
                            className="drop-shadow-2xl"
                        />
                    </motion.div>
                    <motion.div
                        style={{ y: up }}
                        className="absolute end-[8%] bottom-[6%] w-[42%] rotate-12"
                    >
                        <ProductArt
                            art={{ kind: "watch", band: "loop" }}
                            color="#7b5cd6"
                            className="drop-shadow-2xl"
                        />
                    </motion.div>
                </div>

                <div>
                    <Reveal>
                        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            {t("about.story.title")}
                        </h2>
                    </Reveal>
                    <Reveal delay={0.05}>
                        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
                            {t("about.story.text1")}
                        </p>
                    </Reveal>
                    <Reveal delay={0.1}>
                        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                            {t("about.story.text2")}
                        </p>
                    </Reveal>
                    <Reveal delay={0.15}>
                        <blockquote className="mt-8 border-s-4 border-primary ps-5 font-serif text-2xl italic rtl:not-italic">
                            {t("about.story.quote")}
                        </blockquote>
                    </Reveal>
                </div>
            </section>

            {/* Numbers */}
            <section className="site-container py-16">
                <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[2rem] border border-border bg-border lg:grid-cols-4">
                    {numbers.map((number, index) => (
                        <Reveal
                            key={number.label}
                            delay={index * 0.06}
                            className="bg-card p-8 text-center"
                        >
                            <p className="text-5xl font-black tracking-tight tabular-nums sm:text-6xl">
                                {number.value}
                                <span className="text-primary">+</span>
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {number.label}
                            </p>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* Values */}
            <section className="site-container py-12">
                <SectionHeading
                    eyebrow={t("about.values.eyebrow")}
                    title={t("about.values.title")}
                    accent={t("about.values.accent")}
                />
                <div className="mt-12 grid gap-5 sm:grid-cols-2">
                    {values.map(({ icon: Icon, title, text }, index) => (
                        <Reveal key={title} delay={(index % 2) * 0.08}>
                            <div className="group h-full rounded-[2rem] border border-border bg-card p-8 transition-colors hover:border-primary/50">
                                <span className="grid size-14 place-items-center rounded-2xl bg-primary text-primary-foreground transition-transform duration-500 group-hover:-rotate-6">
                                    <Icon className="size-6" />
                                </span>
                                <h3 className="mt-6 text-2xl font-bold">
                                    {title}
                                </h3>
                                <p className="mt-3 text-muted-foreground">
                                    {text}
                                </p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            <VisitBanner />
        </WebsiteLayout>
    );
}
