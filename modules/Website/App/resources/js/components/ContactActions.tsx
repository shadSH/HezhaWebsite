import { MapPin, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { cn } from "@/lib/utils";
import { site } from "../data/site";
import { useLocale } from "../hooks/useLocale";
import { phoneLink, whatsappLink } from "../lib/site";
import { buttonClass } from "./ui";

/** The three ways to reach the store: WhatsApp, a call, directions. */
export default function ContactActions({
    message,
    className,
    size = "lg",
    compact = false,
}: {
    message?: string;
    className?: string;
    size?: "md" | "lg";
    compact?: boolean;
}) {
    const { t } = useLocale();

    return (
        <div className={cn("flex flex-wrap gap-3", className)}>
            <a
                href={whatsappLink(message ?? t("whatsapp.general"))}
                target="_blank"
                rel="noreferrer"
                className={buttonClass("primary", size, "flex-1 sm:flex-none")}
            >
                <FaWhatsapp />
                {t("contact.whatsapp")}
            </a>
            <a
                href={phoneLink()}
                className={buttonClass(
                    "outline",
                    size,
                    compact ? "px-0 size-13" : "",
                )}
                aria-label={t("contact.call")}
            >
                <Phone />
                {!compact && t("contact.call")}
            </a>
            {!compact && (
                <a
                    href={site.mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={buttonClass("ghost", size)}
                >
                    <MapPin />
                    {t("contact.directions")}
                </a>
            )}
        </div>
    );
}
