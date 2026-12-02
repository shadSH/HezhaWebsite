import { useId, type ReactNode } from "react";
import { darken, isDark, isLight, lighten, mix } from "../lib/color";
import type { ArtSpec, BandStyle } from "../types/catalog";
import { cn } from "@/lib/utils";

/**
 * Product drawings used until real photos are uploaded. Every drawing is
 * tinted with the selected color, so picking a swatch re-colors the
 * product live. All shading is relative to that color, so any color works.
 */

type ArtProps = {
    art: ArtSpec;
    color: string;
    /** Draw see-through (clear cases, glass). */
    clear?: boolean;
    className?: string;
    title?: string;
};

type PartProps = { id: string; color: string; clear: boolean; art: ArtSpec };

/** Accent used on screens (watch faces, LEDs): the product color unless it's too dark or pale. */
function screenAccent(color: string) {
    return isDark(color) || isLight(color) ? "#ff7a3d" : lighten(color, 0.15);
}

export default function ProductArt({
    art,
    color,
    clear = false,
    className,
    title,
}: ArtProps) {
    const id = useId().replace(/:/g, "");
    const props: PartProps = { id, color, clear, art };

    let body: ReactNode;

    switch (art.kind) {
        case "watch":
            body = <Watch {...props} band={art.band ?? "sport"} />;
            break;
        case "watch-bumper":
            body = <WatchBumper {...props} />;
            break;
        case "watch-dock":
            body = <WatchDock {...props} />;
            break;
        case "phone-case":
            body = <PhoneCase {...props} />;
            break;
        case "earbuds":
            body = <Earbuds {...props} />;
            break;
        case "power-bank":
            body = <PowerBank {...props} />;
            break;
        case "charger":
            body = <Charger {...props} />;
            break;
        case "cable":
            body = <Cable {...props} />;
            break;
        case "screen-protector":
            body = <ScreenProtector {...props} />;
            break;
        case "wireless-pad":
            body = <WirelessPad {...props} />;
            break;
        case "stand":
            body = <Stand {...props} />;
            break;
    }

    return (
        <svg
            viewBox="0 0 400 400"
            className={cn(
                "product-art h-full w-full overflow-visible",
                className,
            )}
            role="img"
            aria-label={title}
        >
            <defs>
                {/* Generic lighting laid over any colored shape. */}
                <linearGradient id={`${id}-light`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.38" />
                    <stop offset="0.45" stopColor="#fff" stopOpacity="0.04" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.32" />
                </linearGradient>
                <linearGradient id={`${id}-roundH`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#000" stopOpacity="0.32" />
                    <stop offset="0.3" stopColor="#fff" stopOpacity="0.12" />
                    <stop offset="0.55" stopColor="#fff" stopOpacity="0.2" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.38" />
                </linearGradient>
                <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#8d9097" />
                    <stop offset="0.35" stopColor="#f2f3f5" />
                    <stop offset="0.6" stopColor="#b8bbc1" />
                    <stop offset="1" stopColor="#6d7077" />
                </linearGradient>
                <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
                    <stop offset="0.35" stopColor="#fff" stopOpacity="0.06" />
                    <stop offset="0.36" stopColor="#fff" stopOpacity="0" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
                <radialGradient id={`${id}-wallpaper`} cx="0.3" cy="0.25" r="1">
                    <stop offset="0" stopColor="#ff8a4c" />
                    <stop offset="0.45" stopColor="#7b5cd6" />
                    <stop offset="1" stopColor="#101425" />
                </radialGradient>
            </defs>
            {body}
        </svg>
    );
}

/* ------------------------------------------------------------------ */
/* Watch + bands                                                       */
/* ------------------------------------------------------------------ */

const BAND_TOP =
    "M146 132 L150 30 Q151 12 168 10 L232 10 Q249 12 250 30 L254 132 Z";
const BAND_BOTTOM =
    "M146 268 L150 370 Q151 388 168 390 L232 390 Q249 388 250 370 L254 268 Z";

function Band({ id, color, band }: PartProps & { band: BandStyle }) {
    const dark = darken(color, 0.35);
    const light = lighten(color, 0.35);
    const isMetal = band === "metal";

    return (
        <g>
            <defs>
                <linearGradient id={`${id}-fade`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#000" stopOpacity="0.45" />
                    <stop offset="0.3" stopColor="#000" stopOpacity="0" />
                    <stop offset="0.7" stopColor="#000" stopOpacity="0" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.45" />
                </linearGradient>
                <pattern
                    id={`${id}-weave`}
                    width="6"
                    height="5"
                    patternUnits="userSpaceOnUse"
                >
                    <rect
                        width="6"
                        height="2.5"
                        fill="#fff"
                        fillOpacity="0.09"
                    />
                    <rect
                        y="2.5"
                        width="6"
                        height="2.5"
                        fill="#000"
                        fillOpacity="0.1"
                    />
                    <rect width="1" height="5" fill="#000" fillOpacity="0.06" />
                </pattern>
                <pattern
                    id={`${id}-braid`}
                    width="10"
                    height="10"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                >
                    <rect width="5" height="10" fill="#fff" fillOpacity="0.1" />
                    <rect
                        x="5"
                        width="5"
                        height="10"
                        fill="#000"
                        fillOpacity="0.12"
                    />
                </pattern>
                <pattern
                    id={`${id}-mesh`}
                    width="4"
                    height="4"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(30)"
                >
                    <rect width="4" height="4" fill={color} />
                    <rect width="2" height="4" fill="#fff" fillOpacity="0.18" />
                    <rect
                        y="2"
                        width="4"
                        height="1"
                        fill="#000"
                        fillOpacity="0.18"
                    />
                </pattern>
            </defs>

            {[BAND_TOP, BAND_BOTTOM].map((d) => (
                <g key={d}>
                    <path d={d} fill={isMetal ? `url(#${id}-mesh)` : color} />
                    {band === "loop" && (
                        <path d={d} fill={`url(#${id}-weave)`} />
                    )}
                    {band === "braided" && (
                        <path d={d} fill={`url(#${id}-braid)`} />
                    )}
                    <path
                        d={d}
                        fill={`url(#${id}-roundH)`}
                        opacity={isMetal ? 0.9 : 0.75}
                    />
                    <path d={d} fill={`url(#${id}-fade)`} />
                </g>
            ))}

            {band === "sport" &&
                [300, 318, 336, 354].map((y) => (
                    <ellipse
                        key={y}
                        cx="200"
                        cy={y}
                        rx="5"
                        ry="3.6"
                        fill={dark}
                        opacity="0.85"
                    />
                ))}
            {band === "sport" && (
                <circle cx="200" cy="58" r="6" fill={dark} opacity="0.7" />
            )}

            {band === "loop" && (
                <g>
                    <rect
                        x="152"
                        y="330"
                        width="96"
                        height="40"
                        rx="10"
                        fill={light}
                        opacity="0.35"
                    />
                    <rect
                        x="148"
                        y="40"
                        width="104"
                        height="14"
                        rx="4"
                        fill={dark}
                        opacity="0.55"
                    />
                </g>
            )}

            {band === "leather" && (
                <g
                    fill="none"
                    stroke={lighten(color, 0.55)}
                    strokeOpacity="0.75"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                >
                    <path d="M157 130 L160 30 M243 130 L240 30" />
                    <path d="M157 270 L160 372 M243 270 L240 372" />
                    {[310, 330, 350].map((y) => (
                        <circle
                            key={y}
                            cx="200"
                            cy={y}
                            r="3.6"
                            fill={dark}
                            stroke="none"
                        />
                    ))}
                </g>
            )}
            {band === "leather" && (
                <g>
                    <rect
                        x="150"
                        y="36"
                        width="100"
                        height="22"
                        rx="7"
                        fill="none"
                        stroke={`url(#${id}-metal)`}
                        strokeWidth="6"
                    />
                    <rect
                        x="197"
                        y="44"
                        width="6"
                        height="26"
                        rx="3"
                        fill={`url(#${id}-metal)`}
                    />
                </g>
            )}

            {band === "metal" && (
                <rect
                    x="149"
                    y="350"
                    width="102"
                    height="26"
                    rx="8"
                    fill={darken(color, 0.15)}
                    stroke={light}
                    strokeOpacity="0.4"
                />
            )}
        </g>
    );
}

function WatchFace({ id, accent }: { id: string; accent: string }) {
    return (
        <g>
            <rect
                x="136"
                y="123"
                width="128"
                height="154"
                rx="35"
                fill="#050608"
            />
            <text
                x="200"
                y="168"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                letterSpacing="2"
                fill={accent}
                fontFamily="Axiforma, sans-serif"
            >
                WED 2
            </text>
            <text
                x="200"
                y="212"
                textAnchor="middle"
                fontSize="44"
                fontWeight="600"
                fill="#f5f5f4"
                fontFamily="Axiforma, sans-serif"
            >
                10:09
            </text>
            {/* Activity rings */}
            <g
                fill="none"
                strokeLinecap="round"
                strokeWidth="5"
                transform="rotate(-90 200 246)"
            >
                <circle
                    cx="200"
                    cy="246"
                    r="17"
                    stroke={accent}
                    strokeOpacity="0.25"
                />
                <circle
                    cx="200"
                    cy="246"
                    r="17"
                    stroke={accent}
                    strokeDasharray="80 200"
                />
                <circle
                    cx="200"
                    cy="246"
                    r="10"
                    stroke="#b9e33f"
                    strokeOpacity="0.25"
                />
                <circle
                    cx="200"
                    cy="246"
                    r="10"
                    stroke="#b9e33f"
                    strokeDasharray="44 200"
                />
            </g>
            <rect
                x="136"
                y="123"
                width="128"
                height="154"
                rx="35"
                fill={`url(#${id}-glass)`}
            />
        </g>
    );
}

function WatchCase({ id, caseColor }: { id: string; caseColor: string }) {
    return (
        <g>
            <rect
                x="124"
                y="111"
                width="152"
                height="178"
                rx="46"
                fill={caseColor}
            />
            <rect
                x="124"
                y="111"
                width="152"
                height="178"
                rx="46"
                fill={`url(#${id}-light)`}
            />
            <rect
                x="125.5"
                y="112.5"
                width="149"
                height="175"
                rx="44.5"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.22"
                strokeWidth="1.5"
            />
            {/* Crown and side button */}
            <rect
                x="272"
                y="158"
                width="12"
                height="40"
                rx="5"
                fill={darken(caseColor, 0.2)}
            />
            <rect
                x="272"
                y="158"
                width="12"
                height="40"
                rx="5"
                fill={`url(#${id}-roundH)`}
            />
            <rect
                x="273"
                y="214"
                width="7"
                height="34"
                rx="3"
                fill={darken(caseColor, 0.25)}
            />
        </g>
    );
}

function Watch(props: PartProps & { band: BandStyle }) {
    const { id, color } = props;

    return (
        <g>
            <Band {...props} />
            <WatchCase id={id} caseColor="#2a2c32" />
            <WatchFace id={id} accent={screenAccent(color)} />
        </g>
    );
}

function WatchBumper({ id, color, clear }: PartProps) {
    return (
        <g>
            <Band
                id={id}
                color="#1d1e22"
                clear={false}
                art={{ kind: "watch" }}
                band="sport"
            />
            <WatchCase id={id} caseColor="#2a2c32" />
            {/* The bumper */}
            <path
                d="M112 150 Q112 99 163 99 L237 99 Q288 99 288 150 L288 250 Q288 301 237 301 L163 301 Q112 301 112 250 Z M136 160 Q136 123 172 123 L228 123 Q264 123 264 160 L264 240 Q264 277 228 277 L172 277 Q136 277 136 240 Z"
                fill={color}
                fillRule="evenodd"
                fillOpacity={clear ? 0.45 : 1}
            />
            <path
                d="M112 150 Q112 99 163 99 L237 99 Q288 99 288 150 L288 250 Q288 301 237 301 L163 301 Q112 301 112 250 Z M136 160 Q136 123 172 123 L228 123 Q264 123 264 160 L264 240 Q264 277 228 277 L172 277 Q136 277 136 240 Z"
                fill={`url(#${id}-light)`}
                fillRule="evenodd"
            />
            <rect
                x="113.5"
                y="100.5"
                width="173"
                height="199"
                rx="50"
                fill="none"
                stroke="#fff"
                strokeOpacity={clear ? 0.7 : 0.25}
                strokeWidth="1.5"
            />
            <WatchFace id={id} accent={screenAccent(color)} />
            {/* Glass cover */}
            <rect
                x="136"
                y="123"
                width="128"
                height="154"
                rx="35"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.35"
                strokeWidth="1.2"
            />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Watch charging dock                                                 */
/* ------------------------------------------------------------------ */

function WatchDock({ id, color }: PartProps) {
    const puck = isLight(color) ? "#dfe0dc" : "#f2f2ef";

    return (
        <g>
            {/* Cable */}
            <path
                d="M300 262 C 340 262, 360 230, 410 236"
                fill="none"
                stroke={darken(color, 0.15)}
                strokeWidth="10"
                strokeLinecap="round"
            />
            {/* Base cylinder */}
            <path
                d="M88 246 L88 282 A112 40 0 0 0 312 282 L312 246 Z"
                fill={darken(color, 0.22)}
            />
            <path
                d="M88 246 L88 282 A112 40 0 0 0 312 282 L312 246 Z"
                fill={`url(#${id}-roundH)`}
                opacity="0.7"
            />
            <ellipse cx="200" cy="246" rx="112" ry="40" fill={color} />
            <ellipse
                cx="200"
                cy="246"
                rx="112"
                ry="40"
                fill={`url(#${id}-light)`}
            />
            <ellipse
                cx="200"
                cy="246"
                rx="111"
                ry="39"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.3"
            />
            {/* Charging puck */}
            <path
                d="M146 222 L146 236 A54 19 0 0 0 254 236 L254 222 Z"
                fill={darken(puck, 0.18)}
            />
            <ellipse cx="200" cy="222" rx="54" ry="19" fill={puck} />
            <ellipse
                cx="200"
                cy="223"
                rx="38"
                ry="12"
                fill={darken(puck, 0.08)}
            />
            <ellipse
                cx="190"
                cy="219"
                rx="16"
                ry="4"
                fill="#fff"
                opacity="0.6"
            />
            {/* Status light */}
            <ellipse
                cx="200"
                cy="294"
                rx="9"
                ry="2.6"
                fill={screenAccent(color)}
            />
            <ellipse
                cx="200"
                cy="294"
                rx="22"
                ry="7"
                fill={screenAccent(color)}
                opacity="0.25"
            />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Phone case                                                          */
/* ------------------------------------------------------------------ */

function PhoneCase({ id, color, clear, art }: PartProps) {
    const body =
        "M162 48 L238 48 Q274 48 274 84 L274 316 Q274 352 238 352 L162 352 Q126 352 126 316 L126 84 Q126 48 162 48 Z";

    return (
        <g transform="rotate(-9 200 200)">
            {clear && (
                <path
                    d={body}
                    fill="#2f333b"
                    transform="translate(4 4) scale(0.98)"
                />
            )}
            {clear && <circle cx="200" cy="214" r="18" fill="#3b4049" />}
            <path d={body} fill={color} fillOpacity={clear ? 0.42 : 1} />
            <path d={body} fill={`url(#${id}-light)`} />
            <path
                d={body}
                fill="none"
                stroke="#fff"
                strokeOpacity={clear ? 0.75 : 0.22}
                strokeWidth="2"
            />

            {/* Side buttons */}
            <rect
                x="273"
                y="118"
                width="5"
                height="38"
                rx="2.5"
                fill={darken(color, 0.2)}
            />
            <rect
                x="122"
                y="108"
                width="5"
                height="22"
                rx="2.5"
                fill={darken(color, 0.2)}
            />
            <rect
                x="122"
                y="140"
                width="5"
                height="34"
                rx="2.5"
                fill={darken(color, 0.2)}
            />

            {/* Camera module */}
            <rect
                x="140"
                y="62"
                width="78"
                height="78"
                rx="22"
                fill={clear ? "#24272e" : darken(color, 0.12)}
            />
            <rect
                x="140"
                y="62"
                width="78"
                height="78"
                rx="22"
                fill={`url(#${id}-light)`}
                opacity="0.6"
            />
            <rect
                x="145"
                y="67"
                width="68"
                height="68"
                rx="18"
                fill="#14161a"
                opacity={clear ? 1 : 0.92}
            />
            {[
                [163, 86],
                [163, 117],
                [194, 101],
            ].map(([cx, cy]) => (
                <g key={`${cx}-${cy}`}>
                    <circle cx={cx} cy={cy} r="13" fill="#2b2e35" />
                    <circle cx={cx} cy={cy} r="10" fill="#07080b" />
                    <circle cx={cx} cy={cy} r="5.5" fill="#1d2a4b" />
                    <circle
                        cx={cx - 3}
                        cy={cy - 3}
                        r="2"
                        fill="#fff"
                        opacity="0.65"
                    />
                </g>
            ))}
            <circle cx="195" cy="78" r="4" fill="#f5e6c4" />
            <circle cx="195" cy="124" r="3.5" fill="#25282f" />

            {art.magsafe && (
                <g opacity={clear ? 0.9 : 0.5}>
                    <circle
                        cx="200"
                        cy="214"
                        r="48"
                        fill="none"
                        stroke="#fff"
                        strokeOpacity="0.4"
                        strokeWidth="3"
                    />
                    <rect
                        x="197.5"
                        y="268"
                        width="5"
                        height="16"
                        rx="2"
                        fill="#fff"
                        fillOpacity="0.4"
                    />
                </g>
            )}
            {/* Soft reflection down the left edge */}
            <path
                d="M134 90 Q132 200 134 310"
                stroke="#fff"
                strokeOpacity="0.25"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
            />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Earbuds                                                             */
/* ------------------------------------------------------------------ */

function Bud({
    id,
    color,
    x,
    y,
    angle,
}: {
    id: string;
    color: string;
    x: number;
    y: number;
    angle: number;
}) {
    const tip = isDark(color) ? "#2c2e33" : mix(color, "#8d9097", 0.35);

    return (
        <g transform={`translate(${x} ${y}) rotate(${angle})`}>
            <rect x="-10" y="6" width="20" height="78" rx="10" fill={color} />
            <rect
                x="-10"
                y="6"
                width="20"
                height="78"
                rx="10"
                fill={`url(#${id}-roundH)`}
            />
            <ellipse cx="-14" cy="-4" rx="16" ry="14" fill={tip} />
            <ellipse cx="2" cy="0" rx="28" ry="25" fill={color} />
            <ellipse cx="2" cy="0" rx="28" ry="25" fill={`url(#${id}-light)`} />
            <ellipse
                cx="12"
                cy="-6"
                rx="7"
                ry="5"
                fill="#0c0d10"
                opacity="0.65"
            />
            <rect
                x="-4"
                y="72"
                width="8"
                height="8"
                rx="4"
                fill={darken(color, 0.25)}
                opacity="0.6"
            />
        </g>
    );
}

function Earbuds({ id, color }: PartProps) {
    return (
        <g>
            <Bud id={id} color={color} x={150} y={110} angle={-22} />
            <Bud id={id} color={color} x={256} y={96} angle={18} />
            {/* Case */}
            <rect
                x="106"
                y="196"
                width="188"
                height="124"
                rx="58"
                fill={color}
            />
            <rect
                x="106"
                y="196"
                width="188"
                height="124"
                rx="58"
                fill={`url(#${id}-light)`}
            />
            <path
                d="M109 236 Q200 246 291 236"
                fill="none"
                stroke={darken(color, 0.35)}
                strokeOpacity="0.55"
                strokeWidth="2"
            />
            <rect
                x="107.5"
                y="197.5"
                width="185"
                height="121"
                rx="56.5"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.3"
                strokeWidth="1.5"
            />
            <ellipse
                cx="162"
                cy="214"
                rx="34"
                ry="7"
                fill="#fff"
                opacity="0.25"
            />
            <circle cx="200" cy="278" r="4" fill="#7ef0a8" />
            <circle cx="200" cy="278" r="11" fill="#7ef0a8" opacity="0.25" />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Power bank                                                          */
/* ------------------------------------------------------------------ */

function PowerBank({ id, color, art }: PartProps) {
    const accent = screenAccent(color);

    return (
        <g>
            {/* Thickness */}
            <rect
                x="136"
                y="80"
                width="150"
                height="262"
                rx="36"
                fill={darken(color, 0.35)}
            />
            <rect
                x="122"
                y="68"
                width="150"
                height="262"
                rx="36"
                fill={color}
            />
            <rect
                x="122"
                y="68"
                width="150"
                height="262"
                rx="36"
                fill={`url(#${id}-light)`}
            />
            <rect
                x="123.5"
                y="69.5"
                width="147"
                height="259"
                rx="34.5"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.3"
                strokeWidth="1.5"
            />
            <circle
                cx="197"
                cy="186"
                r="52"
                fill="none"
                stroke={isLight(color) ? "#000" : "#fff"}
                strokeOpacity="0.12"
                strokeWidth="3"
            />
            <text
                x="197"
                y="192"
                textAnchor="middle"
                fontSize="20"
                fontWeight="800"
                letterSpacing="2"
                fill={isLight(color) ? "#000" : "#fff"}
                fillOpacity="0.28"
                fontFamily="Axiforma, sans-serif"
            >
                {art.label ?? ""}
            </text>
            {/* Battery level lights */}
            {[0, 1, 2, 3].map((i) => (
                <g key={i}>
                    <circle
                        cx={173 + i * 16}
                        cy="296"
                        r="4"
                        fill={
                            i < 3
                                ? accent
                                : isLight(color)
                                  ? "#00000030"
                                  : "#ffffff30"
                        }
                    />
                    {i < 3 && (
                        <circle
                            cx={173 + i * 16}
                            cy="296"
                            r="9"
                            fill={accent}
                            opacity="0.22"
                        />
                    )}
                </g>
            ))}
            {/* USB-C port on the thickness edge */}
            <rect
                x="270"
                y="190"
                width="10"
                height="34"
                rx="5"
                fill="#0c0d10"
                opacity="0.8"
            />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Wall charger (isometric cube)                                       */
/* ------------------------------------------------------------------ */

function Pin({ x, y, id }: { x: number; y: number; id: string }) {
    return (
        <g>
            <ellipse cx={x} cy={y} rx="8" ry="4.6" fill="#000" opacity="0.35" />
            <rect
                x={x - 6}
                y={y - 52}
                width="12"
                height="52"
                fill={`url(#${id}-metal)`}
            />
            <ellipse cx={x} cy={y - 52} rx="6" ry="3.4" fill="#f5f6f7" />
        </g>
    );
}

function Charger({ id, color, art }: PartProps) {
    const top = lighten(color, isLight(color) ? 0.4 : 0.22);
    const left = color;
    const right = darken(color, isLight(color) ? 0.12 : 0.28);
    const ink = isLight(color) ? "#000" : "#fff";

    return (
        <g>
            <polygon points="105,185 200,240 200,350 105,295" fill={left} />
            <polygon
                points="105,185 200,240 200,350 105,295"
                fill={`url(#${id}-light)`}
                opacity="0.5"
            />
            <polygon points="200,240 295,185 295,295 200,350" fill={right} />
            <polygon points="200,130 295,185 200,240 105,185" fill={top} />
            <path
                d="M105 185 L200 240 L295 185"
                fill="none"
                stroke="#fff"
                strokeOpacity="0.45"
                strokeWidth="1.5"
                strokeLinejoin="round"
            />
            <path
                d="M200 240 L200 350"
                stroke="#fff"
                strokeOpacity="0.18"
                strokeWidth="1.5"
            />

            {/* Printed label on the left face */}
            <g transform="matrix(0.95 0.55 0 1.1 105 185)">
                <text
                    x="50"
                    y="52"
                    textAnchor="middle"
                    fontSize="18"
                    fontWeight="800"
                    fill={ink}
                    fillOpacity="0.35"
                    fontFamily="Axiforma, sans-serif"
                >
                    {art.label ?? ""}
                </text>
                <text
                    x="50"
                    y="66"
                    textAnchor="middle"
                    fontSize="7"
                    fontWeight="600"
                    letterSpacing="2"
                    fill={ink}
                    fillOpacity="0.3"
                    fontFamily="Axiforma, sans-serif"
                >
                    GaN · FAST
                </text>
            </g>

            {/* Ports on the right face */}
            <g transform="matrix(0.95 -0.55 0 1.1 200 240)">
                <rect
                    x="28"
                    y="26"
                    width="44"
                    height="11"
                    rx="5.5"
                    fill="#0b0c0e"
                />
                <rect
                    x="34"
                    y="30"
                    width="32"
                    height="3"
                    rx="1.5"
                    fill="#9a9da3"
                />
                <rect
                    x="28"
                    y="46"
                    width="44"
                    height="11"
                    rx="5.5"
                    fill="#0b0c0e"
                />
                <rect
                    x="34"
                    y="50"
                    width="32"
                    height="3"
                    rx="1.5"
                    fill="#9a9da3"
                />
                <rect
                    x="24"
                    y="68"
                    width="52"
                    height="14"
                    rx="2"
                    fill="#0b0c0e"
                />
                <rect x="28" y="71" width="44" height="4" fill="#3d6be0" />
            </g>

            <Pin x={211} y={178} id={id} />
            <Pin x={189} y={192} id={id} />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Cable                                                               */
/* ------------------------------------------------------------------ */

function Plug({
    id,
    color,
    transform,
}: {
    id: string;
    color: string;
    transform: string;
}) {
    return (
        <g transform={transform}>
            <rect
                x="-14"
                y="-7"
                width="14"
                height="14"
                rx="3"
                fill={darken(color, 0.2)}
            />
            <rect x="-74" y="-12" width="62" height="24" rx="10" fill={color} />
            <rect
                x="-74"
                y="-12"
                width="62"
                height="24"
                rx="10"
                fill={`url(#${id}-light)`}
            />
            <rect
                x="-98"
                y="-8"
                width="26"
                height="16"
                rx="6"
                fill={`url(#${id}-metal)`}
            />
            <rect x="-95" y="-3" width="20" height="6" rx="3" fill="#202226" />
        </g>
    );
}

function Cable({ id, color }: PartProps) {
    const path =
        "M124 300 C 200 300, 262 292, 274 248 C 286 204, 238 176, 196 190 C 150 205, 146 262, 196 266 C 250 270, 300 236, 300 180 L 300 120";

    return (
        <g transform="translate(28 34)">
            <path
                d={path}
                fill="none"
                stroke={darken(color, 0.3)}
                strokeWidth="15"
                strokeLinecap="round"
                transform="translate(2 3)"
                opacity="0.4"
            />
            <path
                d={path}
                fill="none"
                stroke={color}
                strokeWidth="14"
                strokeLinecap="round"
            />
            <path
                d={path}
                fill="none"
                stroke="#000"
                strokeOpacity="0.16"
                strokeWidth="14"
                strokeDasharray="2.5 2.5"
            />
            <path
                d={path}
                fill="none"
                stroke="#fff"
                strokeOpacity="0.3"
                strokeWidth="3"
                strokeLinecap="round"
                transform="translate(-2 -3)"
            />
            <Plug id={id} color={color} transform="translate(124 300)" />
            <Plug
                id={id}
                color={color}
                transform="translate(300 120) rotate(90)"
            />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Screen protector                                                    */
/* ------------------------------------------------------------------ */

function ScreenProtector({ id, color }: PartProps) {
    const phone =
        "M168 56 L240 56 Q272 56 272 88 L272 316 Q272 348 240 348 L168 348 Q136 348 136 316 L136 88 Q136 56 168 56 Z";

    return (
        <g transform="rotate(-8 200 200)">
            {/* Phone, screen side up */}
            <path d={phone} fill="#121317" stroke="#6b6e76" strokeWidth="4" />
            <rect
                x="144"
                y="64"
                width="120"
                height="276"
                rx="26"
                fill={`url(#${id}-wallpaper)`}
            />
            <rect
                x="182"
                y="74"
                width="44"
                height="13"
                rx="6.5"
                fill="#050506"
            />
            <text
                x="204"
                y="150"
                textAnchor="middle"
                fontSize="38"
                fontWeight="600"
                fill="#fff"
                fillOpacity="0.9"
                fontFamily="Axiforma, sans-serif"
            >
                9:41
            </text>

            {/* Glass sheet lifted above it */}
            <g transform="translate(-30 -26)">
                <path
                    d={phone}
                    fill="#000"
                    opacity="0.18"
                    transform="translate(14 18)"
                />
                <path d={phone} fill={color} fillOpacity="0.3" />
                <path d={phone} fill={`url(#${id}-glass)`} />
                <path
                    d={phone}
                    fill="none"
                    stroke="#fff"
                    strokeOpacity="0.85"
                    strokeWidth="1.6"
                />
                <path
                    d={phone}
                    fill="none"
                    stroke="#fff"
                    strokeOpacity="0.25"
                    strokeWidth="1.2"
                    transform="translate(3 3)"
                />
                <rect
                    x="182"
                    y="74"
                    width="44"
                    height="13"
                    rx="6.5"
                    fill="none"
                    stroke="#fff"
                    strokeOpacity="0.55"
                />
                <text
                    x="160"
                    y="330"
                    fontSize="11"
                    fontWeight="700"
                    letterSpacing="1.5"
                    fill="#fff"
                    fillOpacity="0.8"
                    fontFamily="Axiforma, sans-serif"
                >
                    9H
                </text>
            </g>
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Wireless charging pad                                               */
/* ------------------------------------------------------------------ */

function WirelessPad({ id, color }: PartProps) {
    const accent = "#8fd7ff";

    return (
        <g>
            <path
                d="M78 212 L78 238 A122 46 0 0 0 322 238 L322 212 Z"
                fill={darken(color, 0.3)}
            />
            <path
                d="M78 212 L78 238 A122 46 0 0 0 322 238 L322 212 Z"
                fill={`url(#${id}-roundH)`}
                opacity="0.6"
            />
            <ellipse cx="200" cy="212" rx="122" ry="46" fill={color} />
            <ellipse
                cx="200"
                cy="212"
                rx="122"
                ry="46"
                fill={`url(#${id}-light)`}
            />
            <ellipse
                cx="200"
                cy="212"
                rx="104"
                ry="38"
                fill="none"
                stroke={isLight(color) ? "#000" : "#fff"}
                strokeOpacity="0.12"
                strokeWidth="2"
            />
            <ellipse
                cx="200"
                cy="212"
                rx="60"
                ry="22"
                fill="none"
                stroke={isLight(color) ? "#000" : "#fff"}
                strokeOpacity="0.1"
                strokeWidth="2"
            />
            <ellipse
                cx="180"
                cy="196"
                rx="50"
                ry="10"
                fill="#fff"
                opacity="0.18"
            />
            {/* Charging signal */}
            <g
                fill="none"
                stroke={accent}
                strokeLinecap="round"
                strokeWidth="3"
            >
                <path d="M184 150 Q200 138 216 150" opacity="0.9" />
                <path d="M174 136 Q200 116 226 136" opacity="0.55" />
                <path d="M164 122 Q200 94 236 122" opacity="0.25" />
            </g>
            <ellipse cx="200" cy="252" rx="12" ry="3" fill={accent} />
            <ellipse
                cx="200"
                cy="252"
                rx="30"
                ry="8"
                fill={accent}
                opacity="0.25"
            />
        </g>
    );
}

/* ------------------------------------------------------------------ */
/* Desk stand (side view, phone resting on it)                         */
/* ------------------------------------------------------------------ */

function Stand({ id, color }: PartProps) {
    const edge = darken(color, 0.28);

    return (
        <g>
            {/* Base plate */}
            <rect x="78" y="300" width="244" height="22" rx="11" fill={edge} />
            <rect x="78" y="294" width="244" height="18" rx="9" fill={color} />
            <rect
                x="78"
                y="294"
                width="244"
                height="18"
                rx="9"
                fill={`url(#${id}-roundH)`}
                opacity="0.5"
            />
            <rect
                x="96"
                y="320"
                width="24"
                height="5"
                rx="2.5"
                fill="#111"
                opacity="0.6"
            />
            <rect
                x="282"
                y="320"
                width="24"
                height="5"
                rx="2.5"
                fill="#111"
                opacity="0.6"
            />

            {/* Back brace, meeting the arm at its hinge */}
            <path
                d="M262 298 L199 194"
                stroke={edge}
                strokeWidth="18"
                strokeLinecap="round"
            />
            <path
                d="M262 298 L199 194"
                stroke={color}
                strokeWidth="14"
                strokeLinecap="round"
            />
            {/* Main arm */}
            <path
                d="M148 298 L238 116"
                stroke={edge}
                strokeWidth="22"
                strokeLinecap="round"
            />
            <path
                d="M148 298 L238 116"
                stroke={color}
                strokeWidth="18"
                strokeLinecap="round"
            />
            <path
                d="M146 292 L234 114"
                stroke="#fff"
                strokeOpacity="0.35"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <circle
                cx="199"
                cy="194"
                r="12"
                fill={color}
                stroke={edge}
                strokeWidth="3"
            />
            <circle cx="199" cy="194" r="4" fill={edge} />
            <circle
                cx="152"
                cy="290"
                r="11"
                fill={color}
                stroke={edge}
                strokeWidth="3"
            />

            {/* Front lip the phone rests against */}
            <path
                d="M114 296 L114 274"
                stroke={edge}
                strokeWidth="14"
                strokeLinecap="round"
            />
            <path
                d="M114 296 L114 274"
                stroke={color}
                strokeWidth="10"
                strokeLinecap="round"
            />

            {/* Phone leaning on the arm (same angle as the arm) */}
            <g transform="translate(132 285) rotate(26.3)">
                <rect
                    x="-9"
                    y="-250"
                    width="18"
                    height="250"
                    rx="9"
                    fill="#1a1b20"
                />
                <rect
                    x="-9"
                    y="-250"
                    width="6"
                    height="250"
                    rx="3"
                    fill="#7d5cff"
                    opacity="0.9"
                />
                <rect
                    x="-9"
                    y="-250"
                    width="18"
                    height="250"
                    rx="9"
                    fill={`url(#${id}-roundH)`}
                    opacity="0.6"
                />
            </g>
        </g>
    );
}
