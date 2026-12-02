import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { FaWhatsapp } from "react-icons/fa6";
import { useThemeStyle } from "@/hooks/useThemeStyle";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import { useLocale } from "../hooks/useLocale";
import { whatsappLink } from "../lib/site";

interface WebsiteLayoutProps {
    children: ReactNode;
    /** Show the round WhatsApp button in the corner on phones. */
    floatingContact?: boolean;
}

export default function WebsiteLayout({
    children,
    floatingContact = true,
}: WebsiteLayoutProps) {
    useThemeStyle();
    const { t, lang } = useLocale();

    // Keep <html lang> in step with the language picked in the header.
    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    return (
        <MotionConfig reducedMotion="user">
            <div className="relative min-h-screen overflow-x-clip bg-background text-foreground">
                <a
                    href="#main"
                    className="sr-only z-[80] rounded-full bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
                >
                    {t("common.skipToContent")}
                </a>
                <SiteHeader />
                <main id="main">{children}</main>
                <SiteFooter />

                {floatingContact && (
                    <a
                        href={whatsappLink(t("whatsapp.general"))}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={t("header.askUs")}
                        className="fixed end-4 bottom-4 z-40 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-[0_15px_40px_-10px_var(--glow)] transition-transform hover:scale-105 md:hidden"
                    >
                        <FaWhatsapp className="size-6" />
                    </a>
                )}
            </div>
        </MotionConfig>
    );
}
