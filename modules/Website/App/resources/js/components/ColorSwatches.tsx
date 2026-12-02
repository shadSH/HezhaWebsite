import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale } from "../hooks/useLocale";
import { isLight } from "../lib/color";
import type { ProductColor } from "../types/catalog";

/** Checkerboard shown behind see-through colors. */
const CLEAR_BG =
    "repeating-conic-gradient(#d7dde2 0% 25%, #ffffff 0% 50%) 50% / 8px 8px";

export function swatchBackground(color: ProductColor) {
    return color.family === "clear"
        ? `linear-gradient(${color.hex}99, ${color.hex}99), ${CLEAR_BG}`
        : `radial-gradient(circle at 30% 28%, color-mix(in oklch, ${color.hex}, white 28%), ${color.hex} 55%, color-mix(in oklch, ${color.hex}, black 22%))`;
}

export function Swatch({
    color,
    className,
}: {
    color: ProductColor;
    className?: string;
}) {
    return (
        <span
            className={cn(
                "block rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]",
                className,
            )}
            style={{ background: swatchBackground(color) }}
        />
    );
}

type Props = {
    colors: ProductColor[];
    value: string;
    onChange: (id: string) => void;
    /** Colors that are not in stock (shown crossed out, still selectable). */
    unavailable?: string[];
    size?: "sm" | "md" | "lg";
    /** How many to show before "+n". */
    limit?: number;
    className?: string;
    label?: string;
};

const sizes = {
    sm: "size-5",
    md: "size-8",
    lg: "size-11",
};

export default function ColorSwatches({
    colors,
    value,
    onChange,
    unavailable = [],
    size = "md",
    limit,
    className,
    label,
}: Props) {
    const { tr, t } = useLocale();
    const shown = limit ? colors.slice(0, limit) : colors;
    const hidden = colors.length - shown.length;

    return (
        <div
            role="radiogroup"
            aria-label={label ?? t("product.color")}
            className={cn("flex flex-wrap items-center gap-2", className)}
        >
            {shown.map((color) => {
                const selected = color.id === value;
                const soldOut = unavailable.includes(color.id);
                const name = tr(color.name);

                return (
                    <button
                        key={color.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        aria-label={
                            soldOut ? `${name} (${t("product.soldOut")})` : name
                        }
                        title={name}
                        onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            onChange(color.id);
                        }}
                        onMouseEnter={
                            size === "sm" ? () => onChange(color.id) : undefined
                        }
                        className={cn(
                            "relative grid shrink-0 place-items-center rounded-full p-[3px] ring-offset-background transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            selected
                                ? "ring-2 ring-foreground"
                                : "ring-1 ring-transparent hover:ring-border",
                            size === "sm" && "p-[2px]",
                        )}
                    >
                        <Swatch color={color} className={sizes[size]} />
                        {soldOut && (
                            <span
                                aria-hidden
                                className="absolute inset-0 grid place-items-center"
                            >
                                <span className="h-[1.5px] w-[70%] rotate-45 rounded bg-foreground/70" />
                            </span>
                        )}
                        {selected && size === "lg" && (
                            <Check
                                aria-hidden
                                className={cn(
                                    "absolute size-4",
                                    isLight(color.hex)
                                        ? "text-black/70"
                                        : "text-white",
                                )}
                                strokeWidth={3}
                            />
                        )}
                    </button>
                );
            })}
            {hidden > 0 && (
                <span className="text-xs font-medium text-muted-foreground">
                    +{hidden}
                </span>
            )}
        </div>
    );
}
