import { Link } from "@inertiajs/react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useLocale } from "../hooks/useLocale";
import { discountPercent } from "../lib/catalog";
import type { Product } from "../types/catalog";

/* ------------------------------------------------------------------ */
/* Logo                                                                */
/* ------------------------------------------------------------------ */

export function Logo({ className }: { className?: string }) {
    const { siteName } = useLocale();

    return (
        <span className={cn("inline-flex items-center gap-2.5", className)}>
            <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden>
                <rect width="40" height="40" rx="12" className="fill-primary" />
                <rect
                    x="14.5"
                    y="4"
                    width="11"
                    height="9"
                    rx="3"
                    className="fill-primary-foreground"
                    opacity="0.55"
                />
                <rect
                    x="14.5"
                    y="27"
                    width="11"
                    height="9"
                    rx="3"
                    className="fill-primary-foreground"
                    opacity="0.55"
                />
                <rect
                    x="10.5"
                    y="10"
                    width="19"
                    height="20"
                    rx="6.5"
                    className="fill-primary-foreground"
                />
                <circle cx="20" cy="20" r="3.2" className="fill-primary" />
            </svg>
            <span className="text-xl font-black tracking-tight lowercase">
                {siteName}
                <span className="text-primary">.</span>
            </span>
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Scroll reveal                                                       */
/* ------------------------------------------------------------------ */

export function Reveal({
    children,
    delay = 0,
    y = 28,
    className,
}: {
    children: ReactNode;
    delay?: number;
    y?: number;
    className?: string;
}) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
        >
            {children}
        </motion.div>
    );
}

/* ------------------------------------------------------------------ */
/* Section heading                                                     */
/* ------------------------------------------------------------------ */

export function Eyebrow({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                "inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase rtl:tracking-normal",
                className,
            )}
        >
            <span className="size-1.5 rounded-full bg-primary" />
            {children}
        </span>
    );
}

/** Title with an optional accent part set in the serif italic. */
export function Title({
    children,
    accent,
    as: Tag = "h2",
    className,
}: {
    children: ReactNode;
    accent?: ReactNode;
    as?: "h1" | "h2" | "h3";
    className?: string;
}) {
    return (
        <Tag className={cn("text-balance font-bold tracking-tight", className)}>
            {children}
            {accent && (
                <>
                    {" "}
                    <span className="font-serif font-normal text-primary italic rtl:not-italic">
                        {accent}
                    </span>
                </>
            )}
        </Tag>
    );
}

export function SectionHeading({
    eyebrow,
    title,
    accent,
    description,
    action,
    className,
    align = "start",
}: {
    eyebrow?: ReactNode;
    title: ReactNode;
    accent?: ReactNode;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
    align?: "start" | "center";
}) {
    return (
        <Reveal
            className={cn(
                "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
                align === "center" &&
                    "items-center text-center md:flex-col md:items-center",
                className,
            )}
        >
            <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
                {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
                <Title
                    accent={accent}
                    className="mt-4 text-3xl sm:text-4xl lg:text-5xl"
                >
                    {title}
                </Title>
                {description && (
                    <p className="mt-4 text-base text-muted-foreground sm:text-lg">
                        {description}
                    </p>
                )}
            </div>
            {action}
        </Reveal>
    );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

const buttonStyles = {
    primary:
        "bg-primary text-primary-foreground shadow-[0_10px_30px_-10px_var(--glow)] hover:brightness-110",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/70",
    outline:
        "border border-border bg-background/40 backdrop-blur hover:bg-secondary",
    ghost: "hover:bg-secondary",
    inverse: "bg-foreground text-background hover:opacity-90",
};

type ButtonVariant = keyof typeof buttonStyles;
type ButtonSize = "sm" | "md" | "lg";

const sizeStyles: Record<ButtonSize, string> = {
    sm: "h-9 px-4 text-sm gap-1.5",
    md: "h-11 px-5 text-sm gap-2",
    lg: "h-13 px-7 text-base gap-2.5",
};

export function buttonClass(
    variant: ButtonVariant = "primary",
    size: ButtonSize = "md",
    className?: string,
) {
    return cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[1.1em] [&_svg]:shrink-0",
        buttonStyles[variant],
        sizeStyles[size],
        className,
    );
}

export function ButtonLink({
    href,
    variant,
    size,
    className,
    children,
}: {
    href: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
    children: ReactNode;
}) {
    return (
        <Link href={href} className={buttonClass(variant, size, className)}>
            {children}
        </Link>
    );
}

export function ArrowLink({
    href,
    children,
    className,
}: {
    href: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <Link
            href={href}
            className={cn(
                "group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground transition-colors hover:text-primary",
                className,
            )}
        >
            {children}
            <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
        </Link>
    );
}

/* ------------------------------------------------------------------ */
/* Price                                                               */
/* ------------------------------------------------------------------ */

export function Price({
    product,
    size = "md",
    className,
}: {
    product: Product;
    size?: "md" | "lg";
    className?: string;
}) {
    const { price, t } = useLocale();
    const off = discountPercent(product);

    return (
        <div
            className={cn(
                "flex flex-wrap items-baseline gap-x-2.5 gap-y-1",
                className,
            )}
        >
            <span
                className={cn(
                    "font-bold tracking-tight whitespace-nowrap tabular-nums",
                    size === "lg" ? "text-3xl sm:text-4xl" : "text-base",
                )}
            >
                {price(product.price)}
            </span>
            {product.compareAt && (
                <>
                    <span
                        className={cn(
                            "whitespace-nowrap text-muted-foreground line-through tabular-nums",
                            size === "lg" ? "text-lg" : "text-sm",
                        )}
                    >
                        {price(product.compareAt)}
                    </span>
                    {size === "lg" && (
                        <span className="rounded-full bg-sale/15 px-2.5 py-1 text-xs font-bold text-sale">
                            {t("product.save", { percent: off })}
                        </span>
                    )}
                </>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Stage: lit pedestal with the color glowing around the product        */
/* ------------------------------------------------------------------ */

export function Stage({
    color,
    children,
    className,
    pedestal = true,
    float = true,
}: {
    color: string;
    children: ReactNode;
    className?: string;
    pedestal?: boolean;
    float?: boolean;
}) {
    return (
        <div
            className={cn(
                "relative isolate flex items-center justify-center",
                className,
            )}
            style={
                {
                    "--ambient": color,
                    transition: "--ambient 0.9s ease",
                } as CSSProperties
            }
        >
            {/* Ambient light in the product color */}
            <div
                aria-hidden
                className="absolute inset-[6%] -z-10 rounded-full opacity-60 blur-3xl dark:opacity-45"
                style={{
                    background:
                        "radial-gradient(circle at 50% 45%, var(--ambient), transparent 65%)",
                }}
            />
            {/* Spotlight cone */}
            <div
                aria-hidden
                className="absolute inset-x-[18%] top-0 bottom-[18%] -z-10 opacity-70 dark:opacity-40"
                style={{
                    background:
                        "linear-gradient(to bottom, color-mix(in oklch, var(--foreground) 0%, transparent), color-mix(in oklch, white 22%, transparent) 70%, transparent)",
                    clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)",
                }}
            />
            {pedestal && (
                <div
                    aria-hidden
                    className="absolute bottom-[4%] left-1/2 -z-10 w-[72%] -translate-x-1/2"
                >
                    <div className="relative aspect-[5/1.35]">
                        <div className="absolute inset-x-0 top-[38%] bottom-0 rounded-b-[50%] bg-gradient-to-b from-stage to-[color-mix(in_oklch,var(--stage)_70%,black)]" />
                        <div
                            className="absolute inset-x-0 top-0 h-[76%] rounded-[50%] border border-white/10 bg-stage"
                            style={{
                                backgroundImage:
                                    "radial-gradient(ellipse at 50% 40%, color-mix(in oklch, var(--ambient) 22%, transparent), transparent 70%)",
                            }}
                        />
                        <div className="absolute inset-x-[22%] top-[22%] h-[30%] rounded-[50%] bg-black/35 blur-md" />
                    </div>
                </div>
            )}
            <div className={cn("relative w-full", float && "animate-float")}>
                {children}
            </div>
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Badges                                                              */
/* ------------------------------------------------------------------ */

export function ProductBadges({
    product,
    className,
}: {
    product: Product;
    className?: string;
}) {
    const { t } = useLocale();
    const off = discountPercent(product);

    return (
        <div className={cn("flex flex-wrap gap-1.5", className)}>
            {product.isNew && (
                <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold tracking-wide text-primary-foreground uppercase rtl:tracking-normal">
                    {t("badge.new")}
                </span>
            )}
            {off > 0 && (
                <span
                    dir="ltr"
                    className="rounded-full bg-sale px-2.5 py-1 text-[11px] font-bold text-white tabular-nums"
                >
                    -{off}%
                </span>
            )}
        </div>
    );
}
