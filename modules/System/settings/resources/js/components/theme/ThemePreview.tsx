import type { TFunction } from "i18next";
import {
    Bell,
    Check,
    ChevronDown,
    Info,
    LayoutGrid,
    List,
    Search,
    Settings,
    Tags,
    Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { themeStyle, type ThemeColors, type ThemeMode } from "./tokens";

interface Props {
    colors: ThemeColors;
    radius: string;
    mode: ThemeMode;
    t: TFunction;
}

const BARS = [62, 85, 48, 72, 95, 58, 80];

/**
 * A small admin screen drawn with the edited colors. It only uses the theme's
 * CSS variables (no component styles), so what you see is exactly the theme.
 */
export function ThemePreview({ colors, radius, mode, t }: Props) {
    return (
        <div
            className={cn(
                "overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-sm",
                mode === "dark" && "dark",
            )}
            style={themeStyle(colors, radius)}
            aria-label={t("settings.theme.preview", "Preview")}
            dir="ltr"
        >
            <div className="flex min-h-[30rem] text-sm">
                {/* Sidebar */}
                <aside className="hidden w-40 shrink-0 flex-col gap-1 border-e border-sidebar-border bg-sidebar p-2 text-sidebar-foreground sm:flex">
                    <div className="mb-2 flex items-center gap-2 px-2 py-1.5">
                        <span className="flex size-6 items-center justify-center rounded-md bg-sidebar-primary text-xs font-bold text-sidebar-primary-foreground">
                            A
                        </span>
                        <span className="font-semibold">Acme</span>
                    </div>
                    {[
                        { icon: LayoutGrid, label: "Dashboard", active: true },
                        { icon: Tags, label: "Categories" },
                        { icon: List, label: "Menus" },
                        { icon: Users, label: "Admins" },
                        { icon: Settings, label: "Settings" },
                    ].map(({ icon: Icon, label, active }) => (
                        <div
                            key={label}
                            className={cn(
                                "flex items-center gap-2 rounded-md px-2 py-1.5",
                                active && "bg-sidebar-accent font-medium text-sidebar-accent-foreground",
                            )}
                        >
                            <Icon className="size-4" />
                            {label}
                        </div>
                    ))}
                </aside>

                {/* Content */}
                <div className="min-w-0 flex-1 space-y-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <p className="font-semibold">Dashboard</p>
                            <p className="text-xs text-muted-foreground">Overview of this month</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="flex size-8 items-center justify-center rounded-md border border-border">
                                <Bell className="size-4" />
                            </span>
                            <span className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground">
                                New report
                            </span>
                        </div>
                    </div>

                    {/* Stat cards */}
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg border border-border bg-card p-3 text-card-foreground">
                            <p className="text-xs text-muted-foreground">Total revenue</p>
                            <p className="text-xl font-bold">$15,231.89</p>
                            <p className="text-xs text-muted-foreground">+20.1% from last month</p>
                            <div className="mt-3 flex h-16 items-end gap-1.5">
                                {BARS.map((height, index) => (
                                    <span
                                        key={index}
                                        className="flex-1 rounded-sm"
                                        style={{
                                            height: `${height}%`,
                                            background: `var(--chart-${(index % 5) + 1})`,
                                        }}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="rounded-lg border border-border bg-card p-3 text-card-foreground">
                            <p className="mb-2 font-medium">Create an account</p>
                            <div className="space-y-2">
                                <span className="flex h-8 items-center gap-2 rounded-md border border-input bg-background px-2 text-xs text-muted-foreground">
                                    <Search className="size-3.5" />
                                    name@example.com
                                </span>
                                <span className="flex h-8 items-center rounded-md border border-input bg-background px-2 text-xs outline-2 outline-offset-1 outline-ring">
                                    Focused field
                                </span>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="flex items-center gap-1.5">
                                        <span className="flex size-4 items-center justify-center rounded-sm bg-primary text-primary-foreground">
                                            <Check className="size-3" />
                                        </span>
                                        Remember me
                                    </span>
                                    <span className="flex h-4 w-7 items-center rounded-full bg-primary p-0.5">
                                        <span className="ms-auto size-3 rounded-full bg-background" />
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Buttons and badges */}
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                        <span className="rounded-md bg-primary px-3 py-1.5 text-primary-foreground">Primary</span>
                        <span className="rounded-md bg-secondary px-3 py-1.5 text-secondary-foreground">Secondary</span>
                        <span className="rounded-md border border-border bg-background px-3 py-1.5">Outline</span>
                        <span className="rounded-md bg-accent px-3 py-1.5 text-accent-foreground">Hovered</span>
                        <span className="rounded-md bg-destructive px-3 py-1.5 text-white">Delete</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium">
                        <span className="rounded-full bg-primary px-2 py-0.5 text-primary-foreground">Active</span>
                        <span className="rounded-full bg-secondary px-2 py-0.5 text-secondary-foreground">Draft</span>
                        <span className="rounded-full border border-border px-2 py-0.5">Archived</span>
                        <span className="rounded-full px-2 py-0.5 text-destructive-foreground ring-1 ring-destructive">
                            Failed
                        </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {/* Popover / dropdown */}
                        <div className="rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md">
                            <div className="flex items-center justify-between px-2 py-1.5 text-xs text-muted-foreground">
                                Language <ChevronDown className="size-3.5" />
                            </div>
                            <div className="rounded-sm bg-accent px-2 py-1.5 text-accent-foreground">English</div>
                            <div className="px-2 py-1.5">العربية</div>
                            <div className="px-2 py-1.5">کوردی</div>
                        </div>

                        {/* Muted notice */}
                        <div className="flex gap-2 rounded-lg bg-muted p-3 text-muted-foreground">
                            <Info className="mt-0.5 size-4 shrink-0" />
                            <p className="text-xs leading-relaxed">
                                Muted boxes are used for hints and empty states. Their text is the muted text color.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
