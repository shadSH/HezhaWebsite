import { Head } from "@inertiajs/react";
import {
    ChevronDown,
    Clock,
    Mail,
    MapPin,
    Navigation,
    Phone,
} from "lucide-react";
import type { ReactNode } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { cn } from "@/lib/utils";
import ContactActions from "../../components/ContactActions";
import { SocialLinks } from "../../components/SiteFooter";
import { Eyebrow, Reveal, Title, buttonClass } from "../../components/ui";
import { site } from "../../data/site";
import { useLocale } from "../../hooks/useLocale";
import WebsiteLayout from "../../layouts/website-layout";
import { openStatus, phoneLink, whatsappLink } from "../../lib/site";

export default function Contact() {
    const { t, tr } = useLocale();
    const status = openStatus();
    const today = new Date().getDay();
    // Start the week on Saturday, as in Kurdistan.
    const week = [6, 0, 1, 2, 3, 4, 5];

    const faqs = [1, 2, 3, 4, 5].map((n) => ({
        q: t(`contactPage.faq.q${n}`),
        a: t(`contactPage.faq.a${n}`),
    }));

    return (
        <WebsiteLayout>
            <Head title={t("contactPage.metaTitle")} />

            <section className="relative isolate overflow-hidden pt-32 pb-12">
                <div
                    aria-hidden
                    className="bg-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]"
                />
                <div
                    aria-hidden
                    className="absolute -top-40 start-[-10%] -z-10 size-[520px] rounded-full bg-primary/25 blur-[120px]"
                />
                <div className="site-container">
                    <Eyebrow>{t("contactPage.eyebrow")}</Eyebrow>
                    <Title
                        as="h1"
                        accent={t("contactPage.accent")}
                        className="mt-5 max-w-4xl text-5xl sm:text-7xl"
                    >
                        {t("contactPage.title")}
                    </Title>
                    <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
                        {t("contactPage.description")}
                    </p>
                    <ContactActions className="mt-8" />
                </div>
            </section>

            <section className="site-container grid gap-5 lg:grid-cols-[1.3fr_1fr]">
                {/* Map */}
                <Reveal className="h-full">
                    <a
                        href={site.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group relative block h-full min-h-[420px] overflow-hidden rounded-[2rem] border border-border bg-surface"
                        aria-label={t("contactPage.openMap")}
                    >
                        <StylizedMap />
                        <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-background/80 p-4 backdrop-blur-xl">
                            <span className="flex items-start gap-3">
                                <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
                                <span>
                                    <span className="block font-semibold">
                                        {t("contactPage.address")}
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        {tr(site.address)}
                                    </span>
                                </span>
                            </span>
                            <span className={buttonClass("primary", "sm")}>
                                <Navigation />
                                {t("contactPage.openMap")}
                            </span>
                        </div>
                    </a>
                </Reveal>

                <div className="grid gap-5">
                    {/* Hours */}
                    <Reveal
                        delay={0.05}
                        className="rounded-[2rem] border border-border bg-card p-6 sm:p-7"
                    >
                        <div className="flex items-center justify-between">
                            <h2 className="flex items-center gap-2 text-lg font-bold">
                                <Clock className="size-5 text-primary" />
                                {t("contactPage.hours")}
                            </h2>
                            <span
                                className={cn(
                                    "rounded-full px-3 py-1 text-xs font-bold",
                                    status.open
                                        ? "bg-success/15 text-success"
                                        : "bg-secondary text-muted-foreground",
                                )}
                            >
                                {status.open
                                    ? t("hours.openNow")
                                    : t("hours.closedNow")}
                            </span>
                        </div>
                        <ul className="mt-5 space-y-1">
                            {week.map((day) => {
                                const hours = site.hours.find(
                                    (h) => h.day === day,
                                );

                                return (
                                    <li
                                        key={day}
                                        className={cn(
                                            "flex items-center justify-between rounded-xl px-3 py-2 text-sm",
                                            day === today &&
                                                "bg-accent font-semibold text-accent-foreground",
                                        )}
                                    >
                                        <span>{t(`hours.days.${day}`)}</span>
                                        <bdi className="tabular-nums">
                                            {hours
                                                ? `${hours.open} – ${hours.close}`
                                                : t("hours.closed")}
                                        </bdi>
                                    </li>
                                );
                            })}
                        </ul>
                    </Reveal>

                    {/* Channels */}
                    <Reveal
                        delay={0.1}
                        className="rounded-[2rem] border border-border bg-card p-6 sm:p-7"
                    >
                        <h2 className="text-lg font-bold">
                            {t("contactPage.reach")}
                        </h2>
                        <div className="mt-4 space-y-2">
                            <Channel
                                href={whatsappLink(t("whatsapp.general"))}
                                icon={<FaWhatsapp className="size-5" />}
                                label="WhatsApp"
                                value={site.phone}
                                external
                            />
                            <Channel
                                href={phoneLink()}
                                icon={<Phone className="size-5" />}
                                label={t("contactPage.phone")}
                                value={site.phone}
                            />
                            <Channel
                                href={`mailto:${site.email}`}
                                icon={<Mail className="size-5" />}
                                label={t("contactPage.email")}
                                value={site.email}
                            />
                        </div>
                        <SocialLinks className="mt-5 flex gap-2" />
                    </Reveal>
                </div>
            </section>

            {/* FAQ */}
            <section className="site-container py-20">
                <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
                    <Reveal>
                        <Eyebrow>{t("contactPage.faqEyebrow")}</Eyebrow>
                        <Title
                            accent={t("contactPage.faqAccent")}
                            className="mt-4 text-4xl"
                        >
                            {t("contactPage.faqTitle")}
                        </Title>
                    </Reveal>
                    <div className="divide-y divide-border border-y border-border">
                        {faqs.map((faq, index) => (
                            <Reveal key={faq.q} delay={index * 0.04}>
                                <details
                                    className="group py-5"
                                    open={index === 0}
                                >
                                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                                        {faq.q}
                                        <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180" />
                                    </summary>
                                    <p className="mt-3 max-w-2xl text-muted-foreground">
                                        {faq.a}
                                    </p>
                                </details>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>
        </WebsiteLayout>
    );
}

function Channel({
    href,
    icon,
    label,
    value,
    external,
}: {
    href: string;
    icon: ReactNode;
    label: string;
    value: string;
    external?: boolean;
}) {
    return (
        <a
            href={href}
            {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
            className="group flex items-center gap-4 rounded-2xl p-3 transition-colors hover:bg-secondary"
        >
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-accent-foreground">
                {icon}
            </span>
            <span className="min-w-0">
                <span className="block text-xs text-muted-foreground">
                    {label}
                </span>
                <bdi className="block truncate font-semibold">{value}</bdi>
            </span>
        </a>
    );
}

/** A drawn city map with a pulsing pin (no third-party map is loaded). */
function StylizedMap() {
    return (
        <svg
            viewBox="0 0 600 460"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 size-full"
            aria-hidden
        >
            <defs>
                <pattern
                    id="blocks"
                    width="60"
                    height="60"
                    patternUnits="userSpaceOnUse"
                >
                    <rect width="60" height="60" fill="var(--surface)" />
                    <rect
                        x="6"
                        y="6"
                        width="48"
                        height="48"
                        rx="6"
                        fill="color-mix(in oklch, var(--foreground) 5%, transparent)"
                    />
                </pattern>
            </defs>
            <rect width="600" height="460" fill="url(#blocks)" />
            <path
                d="M-20 300 C 120 260, 220 340, 340 280 S 520 200, 640 240"
                stroke="color-mix(in oklch, #2f7fb8 45%, transparent)"
                strokeWidth="26"
                fill="none"
            />
            <g stroke="var(--background)" strokeLinecap="round" fill="none">
                <path d="M0 120 L600 150" strokeWidth="18" />
                <path d="M180 0 L240 460" strokeWidth="16" />
                <path d="M420 0 L380 460" strokeWidth="12" />
                <path d="M0 380 L600 360" strokeWidth="12" />
            </g>
            <path
                d="M0 120 L600 150"
                stroke="var(--primary)"
                strokeOpacity="0.55"
                strokeWidth="4"
                strokeDasharray="1 10"
                strokeLinecap="round"
            />
            <circle
                cx="300"
                cy="200"
                r="70"
                fill="var(--primary)"
                opacity="0.12"
            >
                <animate
                    attributeName="r"
                    values="30;80;30"
                    dur="3s"
                    repeatCount="indefinite"
                />
                <animate
                    attributeName="opacity"
                    values="0.25;0;0.25"
                    dur="3s"
                    repeatCount="indefinite"
                />
            </circle>
            <g transform="translate(300 200)">
                <path
                    d="M0 0 C -22 -26, -26 -40, -26 -52 A26 26 0 0 1 26 -52 C 26 -40, 22 -26, 0 0 Z"
                    fill="var(--primary)"
                />
                <circle cy="-52" r="10" fill="var(--primary-foreground)" />
            </g>
        </svg>
    );
}
