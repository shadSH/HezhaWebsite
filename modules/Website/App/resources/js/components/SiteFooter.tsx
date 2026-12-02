import { Link, usePage } from "@inertiajs/react";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { IconType } from "react-icons";
import {
    FaFacebookF,
    FaInstagram,
    FaSnapchat,
    FaTelegram,
    FaTiktok,
    FaWhatsapp,
    FaXTwitter,
    FaYoutube,
} from "react-icons/fa6";
import { route } from "ziggy-js";
import type { SharedData } from "@/types";
import { categories } from "../data/catalog";
import { site } from "../data/site";
import { useLocale } from "../hooks/useLocale";
import { openStatus, phoneLink, whatsappLink } from "../lib/site";
import { Logo } from "./ui";

const SOCIAL_ICONS: Record<string, IconType> = {
    instagram: FaInstagram,
    facebook: FaFacebookF,
    tiktok: FaTiktok,
    snapchat: FaSnapchat,
    telegram: FaTelegram,
    youtube: FaYoutube,
    x: FaXTwitter,
    twitter: FaXTwitter,
    whatsapp: FaWhatsapp,
};

/** Social links from Settings, or the placeholders in data/site.ts. */
export function useSocialLinks() {
    const { props } = usePage<SharedData>();
    const fromSettings = props.settings?.social_media ?? [];
    const links = fromSettings.length
        ? fromSettings.map((s) => ({
              platform: s.platform.toLowerCase(),
              url: s.url,
          }))
        : site.social;

    return links.map((link) => ({
        ...link,
        Icon: SOCIAL_ICONS[link.platform] ?? FaInstagram,
    }));
}

export function SocialLinks({ className }: { className?: string }) {
    const links = useSocialLinks();

    return (
        <div className={className}>
            {links.map(({ platform, url, Icon }) => (
                <a
                    key={platform + url}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={platform}
                    className="grid size-10 place-items-center rounded-full border border-border transition-all duration-300 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                >
                    <Icon className="size-4" />
                </a>
            ))}
        </div>
    );
}

export default function SiteFooter() {
    const { t, tr, siteName } = useLocale();
    const status = openStatus();
    const year = new Date().getFullYear();

    return (
        <footer className="relative mt-24 overflow-hidden border-t border-border bg-surface">
            <div className="site-container grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12">
                <div className="lg:col-span-4">
                    <Logo />
                    <p className="mt-5 max-w-sm text-muted-foreground">
                        {t("footer.about")}
                    </p>
                    <SocialLinks className="mt-6 flex gap-2" />
                </div>

                <div className="lg:col-span-2">
                    <h3 className="text-sm font-semibold">
                        {t("footer.watch")}
                    </h3>
                    <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                        {categories
                            .filter((c) => c.world === "watch")
                            .map((category) => (
                                <li key={category.slug}>
                                    <Link
                                        href={
                                            route("website.products") +
                                            `?category=${category.slug}`
                                        }
                                        className="hover:text-foreground"
                                    >
                                        {tr(category.name)}
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </div>

                <div className="lg:col-span-2">
                    <h3 className="text-sm font-semibold">
                        {t("footer.phone")}
                    </h3>
                    <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                        {categories
                            .filter((c) => c.world === "phone")
                            .slice(0, 6)
                            .map((category) => (
                                <li key={category.slug}>
                                    <Link
                                        href={
                                            route("website.products") +
                                            `?category=${category.slug}`
                                        }
                                        className="hover:text-foreground"
                                    >
                                        {tr(category.name)}
                                    </Link>
                                </li>
                            ))}
                    </ul>
                </div>

                <div className="space-y-4 text-sm lg:col-span-4">
                    <h3 className="font-semibold">{t("footer.visit")}</h3>
                    <a
                        href={site.mapUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex gap-3 text-muted-foreground hover:text-foreground"
                    >
                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                        {tr(site.address)}
                    </a>
                    <p className="flex gap-3 text-muted-foreground">
                        <Clock className="mt-0.5 size-4 shrink-0 text-primary" />
                        <span>
                            <span
                                className={
                                    status.open
                                        ? "font-semibold text-success"
                                        : "font-semibold text-muted-foreground"
                                }
                            >
                                {status.open
                                    ? t("hours.openNow")
                                    : t("hours.closedNow")}
                            </span>
                            {status.today && (
                                <span className="tabular-nums">
                                    {" · "}
                                    <bdi>
                                        {status.today.open} –{" "}
                                        {status.today.close}
                                    </bdi>
                                </span>
                            )}
                        </span>
                    </p>
                    <a
                        href={phoneLink()}
                        className="flex gap-3 text-muted-foreground hover:text-foreground"
                    >
                        <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                        <bdi className="tabular-nums">{site.phone}</bdi>
                    </a>
                    <a
                        href={`mailto:${site.email}`}
                        className="flex gap-3 text-muted-foreground hover:text-foreground"
                    >
                        <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                        {site.email}
                    </a>
                    <a
                        href={whatsappLink(t("whatsapp.general"))}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 font-semibold text-primary"
                    >
                        <FaWhatsapp className="size-4" />
                        {t("header.askUs")}
                    </a>
                </div>
            </div>

            {/* Oversized wordmark */}
            <div
                aria-hidden
                className="site-container pointer-events-none select-none"
            >
                <p className="translate-y-[18%] text-center text-[22vw] leading-none font-black tracking-tighter lowercase opacity-[0.06] lg:text-[17rem]">
                    {siteName}
                </p>
            </div>

            <div className="border-t border-border">
                <div className="site-container flex flex-col items-center justify-between gap-3 py-6 text-xs text-muted-foreground sm:flex-row">
                    <p>
                        © {year} {siteName}. {t("footer.rights")}
                    </p>
                    <p>{t("footer.note")}</p>
                </div>
            </div>
        </footer>
    );
}
