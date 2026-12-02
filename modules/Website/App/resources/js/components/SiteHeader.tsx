import * as Dialog from "@radix-ui/react-dialog";
import { Link, router, usePage } from "@inertiajs/react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Globe, Menu, Moon, Search, Sun, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FaWhatsapp } from "react-icons/fa6";
import { route } from "ziggy-js";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppearance } from "@/hooks/use-appearance";
import { useDirection } from "@/hooks/use-direction";
import { cn } from "@/lib/utils";
import { useLocale } from "../hooks/useLocale";
import { whatsappLink } from "../lib/site";
import type { Locale } from "../types/catalog";
import SearchDialog from "./SearchDialog";
import { Logo, buttonClass } from "./ui";

export const LANGUAGES: { value: Locale; label: string; short: string }[] = [
    { value: "ku", label: "کوردی", short: "KU" },
    { value: "ar", label: "العربية", short: "AR" },
    { value: "en", label: "English", short: "EN" },
];

export function useNavItems() {
    const { t } = useLocale();

    return [
        {
            label: t("nav.shop"),
            href: route("website.products"),
            match: "/products",
            exact: false,
        },
        {
            label: t("nav.watch"),
            href: route("website.products") + "?world=watch",
            match: "/products?world=watch",
            exact: true,
        },
        {
            label: t("nav.phone"),
            href: route("website.products") + "?world=phone",
            match: "/products?world=phone",
            exact: true,
        },
        {
            label: t("nav.brands"),
            href: route("website.brands"),
            match: "/brands",
            exact: false,
        },
        {
            label: t("nav.about"),
            href: route("website.about"),
            match: "/about",
            exact: false,
        },
        {
            label: t("nav.contact"),
            href: route("website.contact"),
            match: "/contact",
            exact: false,
        },
    ];
}

/** Switch the site language (saved in the session) and the page direction. */
export function useLanguageSwitch() {
    const { i18n } = useTranslation();
    const { updateDirection } = useDirection();

    return (lang: Locale) => {
        i18n.changeLanguage(lang);
        updateDirection(lang);
        router.post(
            route("language.switch"),
            { lang },
            { preserveScroll: true },
        );
    };
}

export function LanguageMenu({ className }: { className?: string }) {
    const { lang, t } = useLocale();
    const switchLanguage = useLanguageSwitch();
    const current = LANGUAGES.find((l) => l.value === lang) ?? LANGUAGES[2];

    return (
        <DropdownMenu modal={false}>
            <DropdownMenuTrigger
                className={cn(
                    buttonClass("ghost", "sm", "gap-1.5 px-3"),
                    className,
                )}
                aria-label={t("header.language")}
            >
                <Globe />
                <span className="text-xs font-bold">{current.short}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                className="min-w-40 rounded-2xl p-1.5"
            >
                {LANGUAGES.map((language) => (
                    <DropdownMenuItem
                        key={language.value}
                        onClick={() =>
                            language.value !== lang &&
                            switchLanguage(language.value)
                        }
                        className="flex cursor-pointer items-center justify-between gap-6 rounded-xl px-3 py-2.5"
                    >
                        <span
                            className={cn(
                                language.value !== "en" && "font-rabar",
                            )}
                        >
                            {language.label}
                        </span>
                        {language.value === lang && (
                            <Check className="size-4 text-primary" />
                        )}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function ThemeToggle({ className }: { className?: string }) {
    const { appearance, updateAppearance } = useAppearance();
    const { t } = useLocale();
    const [dark, setDark] = useState(false);

    useEffect(() => {
        setDark(document.documentElement.classList.contains("dark"));
    }, [appearance]);

    return (
        <button
            type="button"
            onClick={() => {
                updateAppearance(dark ? "light" : "dark");
                setDark(!dark);
            }}
            className={cn(buttonClass("ghost", "sm", "size-9 px-0"), className)}
            aria-label={dark ? t("header.lightMode") : t("header.darkMode")}
            title={dark ? t("header.lightMode") : t("header.darkMode")}
        >
            <AnimatePresence mode="wait" initial={false}>
                <motion.span
                    key={dark ? "moon" : "sun"}
                    initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                    transition={{ duration: 0.25 }}
                    className="grid place-items-center"
                >
                    {dark ? <Moon /> : <Sun />}
                </motion.span>
            </AnimatePresence>
        </button>
    );
}

export default function SiteHeader() {
    const { t, lang } = useLocale();
    const { url } = usePage();
    const nav = useNavItems();
    const switchLanguage = useLanguageSwitch();
    const [scrolled, setScrolled] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 12);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            const target = event.target as HTMLElement;
            const typing = target.closest("input, textarea, [contenteditable]");

            if (
                (event.key === "k" && (event.metaKey || event.ctrlKey)) ||
                (event.key === "/" && !typing)
            ) {
                event.preventDefault();
                setSearchOpen(true);
            }
        };

        window.addEventListener("keydown", onKey);

        return () => window.removeEventListener("keydown", onKey);
    }, []);

    useEffect(() => setMenuOpen(false), [url]);

    const isActive = (item: (typeof nav)[number]) => {
        const path = url.split("#")[0];

        if (item.exact) return path === item.match;
        if (item.match === "/products")
            return path.startsWith("/products") && !path.includes("world=");

        return path.startsWith(item.match);
    };

    return (
        <>
            <header
                className={cn(
                    "fixed inset-x-0 top-0 z-50 transition-all duration-500",
                    scrolled ? "py-2" : "py-4",
                )}
            >
                <div className="site-container">
                    <div
                        className={cn(
                            "flex h-14 items-center justify-between gap-3 rounded-full border px-2 ps-4 transition-all duration-500",
                            scrolled
                                ? "border-border bg-background/75 shadow-[0_10px_40px_-20px_rgb(0_0_0/0.35)] backdrop-blur-xl"
                                : "border-transparent bg-transparent",
                        )}
                    >
                        <Link
                            href={route("website.index")}
                            className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            aria-label={t("nav.home")}
                        >
                            <Logo />
                        </Link>

                        <nav
                            className="hidden items-center gap-1 lg:flex"
                            aria-label={t("header.mainNav")}
                        >
                            {nav.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={cn(
                                        "relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
                                        isActive(item)
                                            ? "text-foreground"
                                            : "text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    {isActive(item) && (
                                        <motion.span
                                            layoutId="nav-pill"
                                            className="absolute inset-0 -z-10 rounded-full bg-secondary"
                                            transition={{
                                                type: "spring",
                                                stiffness: 380,
                                                damping: 32,
                                            }}
                                        />
                                    )}
                                    {item.label}
                                </Link>
                            ))}
                        </nav>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setSearchOpen(true)}
                                className={buttonClass(
                                    "ghost",
                                    "sm",
                                    "gap-2 px-3 text-muted-foreground",
                                )}
                                aria-label={t("search.title")}
                            >
                                <Search />
                                <span className="hidden text-sm font-medium xl:inline">
                                    {t("search.short")}
                                </span>
                                <kbd className="hidden rounded-md border border-border px-1.5 py-0.5 font-sans text-[10px] xl:inline">
                                    /
                                </kbd>
                            </button>
                            <LanguageMenu className="hidden sm:inline-flex" />
                            <ThemeToggle className="hidden sm:inline-flex" />
                            <a
                                href={whatsappLink(t("whatsapp.general"))}
                                target="_blank"
                                rel="noreferrer"
                                className={buttonClass(
                                    "primary",
                                    "sm",
                                    "hidden md:inline-flex",
                                )}
                            >
                                <FaWhatsapp />
                                {t("header.askUs")}
                            </a>
                            <button
                                type="button"
                                onClick={() => setMenuOpen(true)}
                                className={buttonClass(
                                    "secondary",
                                    "sm",
                                    "size-10 px-0 lg:hidden",
                                )}
                                aria-label={t("header.openMenu")}
                            >
                                <Menu />
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />

            {/* Mobile menu */}
            <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
                <Dialog.Portal>
                    <Dialog.Content
                        className="fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-background outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
                        aria-describedby={undefined}
                    >
                        <Dialog.Title className="sr-only">
                            {t("header.menu")}
                        </Dialog.Title>
                        <div
                            aria-hidden
                            className="pointer-events-none absolute -end-32 -top-32 size-96 rounded-full bg-primary/25 blur-3xl"
                        />
                        <div className="site-container flex items-center justify-between py-6">
                            <Logo />
                            <Dialog.Close
                                className={buttonClass(
                                    "secondary",
                                    "sm",
                                    "size-10 px-0",
                                )}
                                aria-label={t("common.close")}
                            >
                                <X />
                            </Dialog.Close>
                        </div>
                        <nav className="site-container mt-4 flex flex-col">
                            {[
                                {
                                    label: t("nav.home"),
                                    href: route("website.index"),
                                },
                                ...nav,
                            ].map((item, index) => (
                                <motion.div
                                    key={item.href}
                                    initial={{ opacity: 0, y: 16 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        delay: 0.05 * index,
                                        duration: 0.4,
                                    }}
                                >
                                    <Link
                                        href={item.href}
                                        className="flex items-center justify-between border-b border-border py-4 text-3xl font-bold tracking-tight"
                                    >
                                        {item.label}
                                        <span className="text-sm font-medium text-muted-foreground tabular-nums">
                                            0{index + 1}
                                        </span>
                                    </Link>
                                </motion.div>
                            ))}
                        </nav>
                        <div className="site-container mt-auto space-y-6 py-8">
                            <div className="flex gap-2">
                                {LANGUAGES.map((language) => (
                                    <button
                                        key={language.value}
                                        type="button"
                                        onClick={() =>
                                            language.value !== lang &&
                                            switchLanguage(language.value)
                                        }
                                        className={cn(
                                            "flex-1 rounded-full border px-3 py-2.5 text-sm font-semibold transition-colors",
                                            language.value === lang
                                                ? "border-primary bg-primary text-primary-foreground"
                                                : "border-border",
                                        )}
                                    >
                                        {language.label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex items-center gap-3">
                                <a
                                    href={whatsappLink(t("whatsapp.general"))}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={buttonClass(
                                        "primary",
                                        "lg",
                                        "flex-1",
                                    )}
                                >
                                    <FaWhatsapp />
                                    {t("header.askUs")}
                                </a>
                                <ThemeToggle className="size-13 border border-border" />
                            </div>
                        </div>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </>
    );
}
