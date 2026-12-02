import * as Dialog from "@radix-ui/react-dialog";
import { Head, usePage } from "@inertiajs/react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import ProductArt from "../../components/ProductArt";
import ProductCard from "../../components/ProductCard";
import { Eyebrow, Title, buttonClass } from "../../components/ui";
import { brands, categories, colorFamilies } from "../../data/catalog";
import { useLocale } from "../../hooks/useLocale";
import WebsiteLayout from "../../layouts/website-layout";
import {
    PRICE_STEPS,
    applyFilters,
    availableFamilies,
    countActiveFilters,
    emptyFilters,
    filtersFromQuery,
    filtersToQuery,
    getBrand,
    getCategory,
    variantInFamily,
    type Filters,
    type SortKey,
} from "../../lib/catalog";
import type { ColorFamily, World } from "../../types/catalog";

const currentSearch = (url: string) =>
    typeof window !== "undefined"
        ? window.location.search
        : (url.split("?")[1] ?? "");

const toggle = <T,>(list: T[], value: T) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

export default function Products() {
    const { t, tr } = useLocale();
    const { url } = usePage();
    const [filters, setFilters] = useState<Filters>(() =>
        filtersFromQuery(currentSearch(url)),
    );
    const [drawerOpen, setDrawerOpen] = useState(false);

    // A header link like "?world=watch" opens this page again with new filters.
    useEffect(() => {
        setFilters(filtersFromQuery(currentSearch(url)));
    }, [url]);

    // Keep the address bar in sync so filtered views can be shared.
    useEffect(() => {
        const next = window.location.pathname + filtersToQuery(filters);

        if (next !== window.location.pathname + window.location.search) {
            window.history.replaceState(window.history.state, "", next);
        }
    }, [filters]);

    const results = useMemo(() => applyFilters(filters), [filters]);
    const update = (patch: Partial<Filters>) =>
        setFilters((current) => ({ ...current, ...patch }));
    const active = countActiveFilters(filters);

    const heading =
        filters.categories.length === 1
            ? tr(getCategory(filters.categories[0])?.name)
            : filters.world === "watch"
              ? t("shop.watchTitle")
              : filters.world === "phone"
                ? t("shop.phoneTitle")
                : t("shop.title");

    const visibleCategories = categories.filter(
        (c) => !filters.world || c.world === filters.world,
    );

    return (
        <WebsiteLayout>
            <Head title={heading} />

            {/* Header */}
            <section className="relative isolate overflow-hidden pt-32 pb-8">
                <div
                    aria-hidden
                    className="bg-grid absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent)]"
                />
                <div
                    aria-hidden
                    className="absolute -top-40 end-0 -z-10 size-[520px] rounded-full bg-primary/25 blur-[120px]"
                />
                <div className="site-container">
                    <Eyebrow>{t("shop.eyebrow")}</Eyebrow>
                    <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <Title
                            as="h1"
                            accent={
                                !filters.categories.length && !filters.world
                                    ? t("shop.accent")
                                    : undefined
                            }
                            className="text-4xl sm:text-6xl"
                        >
                            {heading}
                        </Title>
                        <WorldTabs
                            value={filters.world}
                            onChange={(world) =>
                                update({ world, categories: [] })
                            }
                        />
                    </div>
                    <p className="mt-4 max-w-2xl text-muted-foreground sm:text-lg">
                        {t("shop.description")}
                    </p>

                    {/* Category chips */}
                    <div className="no-scrollbar -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
                        {visibleCategories.map((category) => {
                            const selected = filters.categories.includes(
                                category.slug,
                            );

                            return (
                                <button
                                    key={category.slug}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() =>
                                        update({
                                            categories: toggle(
                                                filters.categories,
                                                category.slug,
                                            ),
                                        })
                                    }
                                    className={cn(
                                        "group flex shrink-0 items-center gap-2 rounded-full border py-1 ps-1 pe-4 text-sm font-medium transition-all duration-300",
                                        selected
                                            ? "border-foreground bg-foreground text-background"
                                            : "border-border bg-card hover:border-foreground/40",
                                    )}
                                >
                                    <span className="grid size-8 place-items-center rounded-full bg-surface p-1">
                                        <ProductArt
                                            art={category.art}
                                            color={category.tint}
                                        />
                                    </span>
                                    {tr(category.name)}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="site-container pb-12">
                {/* Toolbar */}
                <div className="sticky top-20 z-30 -mx-2 mb-6 flex items-center gap-2 rounded-full border border-border bg-background/80 p-2 backdrop-blur-xl sm:top-22">
                    <label className="relative flex min-w-0 flex-1 items-center">
                        <Search className="pointer-events-none absolute start-3 size-4 text-muted-foreground" />
                        <span className="sr-only">{t("search.title")}</span>
                        <input
                            type="search"
                            value={filters.q}
                            onChange={(event) =>
                                update({ q: event.target.value })
                            }
                            placeholder={t("shop.searchPlaceholder")}
                            className="h-10 w-full rounded-full bg-transparent ps-10 pe-3 text-sm outline-none placeholder:text-muted-foreground"
                        />
                    </label>
                    <SortSelect
                        value={filters.sort}
                        onChange={(sort) => update({ sort })}
                    />
                    <button
                        type="button"
                        onClick={() => setDrawerOpen(true)}
                        aria-label={t("shop.filters")}
                        className={buttonClass(
                            "secondary",
                            "sm",
                            "h-10 lg:hidden",
                        )}
                    >
                        <SlidersHorizontal />
                        <span className="hidden sm:inline">
                            {t("shop.filters")}
                        </span>
                        {active > 0 && (
                            <span className="grid size-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">
                                {active}
                            </span>
                        )}
                    </button>
                </div>

                <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
                    <aside className="hidden lg:block">
                        <div className="sticky top-40">
                            <FilterPanel filters={filters} update={update} />
                        </div>
                    </aside>

                    <div>
                        <div className="mb-5 flex flex-wrap items-center gap-2">
                            <p
                                className="me-2 text-sm text-muted-foreground"
                                aria-live="polite"
                            >
                                {t("shop.results", { count: results.length })}
                            </p>
                            <ActiveChips filters={filters} update={update} />
                        </div>

                        {results.length ? (
                            <motion.div
                                layout
                                className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3"
                            >
                                <AnimatePresence mode="popLayout">
                                    {results.map((product) => (
                                        <motion.div
                                            key={product.id}
                                            layout
                                            initial={{ opacity: 0, y: 16 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.96 }}
                                            transition={{ duration: 0.35 }}
                                        >
                                            <ProductCard
                                                product={product}
                                                initialColor={
                                                    filters.colors.length
                                                        ? variantInFamily(
                                                              product,
                                                              filters.colors[0],
                                                          ).color
                                                        : undefined
                                                }
                                            />
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </motion.div>
                        ) : (
                            <EmptyState
                                onClear={() =>
                                    setFilters({
                                        ...emptyFilters,
                                        sort: filters.sort,
                                    })
                                }
                            />
                        )}
                    </div>
                </div>
            </section>

            {/* Mobile filter drawer */}
            <Dialog.Root open={drawerOpen} onOpenChange={setDrawerOpen}>
                <Dialog.Portal>
                    <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                    <Dialog.Content
                        aria-describedby={undefined}
                        className="fixed inset-x-0 bottom-0 z-[61] flex max-h-[88svh] flex-col rounded-t-[2rem] border-t border-border bg-background outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom"
                    >
                        <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-border" />
                        <div className="flex items-center justify-between px-6 py-4">
                            <Dialog.Title className="text-lg font-bold">
                                {t("shop.filters")}
                            </Dialog.Title>
                            <Dialog.Close
                                className="grid size-9 place-items-center rounded-full bg-secondary"
                                aria-label={t("common.close")}
                            >
                                <X className="size-4" />
                            </Dialog.Close>
                        </div>
                        <div className="overflow-y-auto px-6 pb-4">
                            <FilterPanel
                                filters={filters}
                                update={update}
                                showWorld
                            />
                        </div>
                        <div className="flex gap-3 border-t border-border p-4">
                            <button
                                type="button"
                                onClick={() =>
                                    setFilters({
                                        ...emptyFilters,
                                        q: filters.q,
                                        sort: filters.sort,
                                    })
                                }
                                className={buttonClass(
                                    "outline",
                                    "lg",
                                    "flex-1",
                                )}
                            >
                                {t("shop.clear")}
                            </button>
                            <Dialog.Close
                                className={buttonClass(
                                    "primary",
                                    "lg",
                                    "flex-[2]",
                                )}
                            >
                                {t("shop.showResults", {
                                    count: results.length,
                                })}
                            </Dialog.Close>
                        </div>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        </WebsiteLayout>
    );
}

/* ------------------------------------------------------------------ */

function WorldTabs({
    value,
    onChange,
}: {
    value: World | null;
    onChange: (world: World | null) => void;
}) {
    const { t } = useLocale();
    const tabs: { value: World | null; label: string }[] = [
        { value: null, label: t("shop.all") },
        { value: "watch", label: t("nav.watch") },
        { value: "phone", label: t("nav.phone") },
    ];

    return (
        <div
            role="tablist"
            className="inline-flex w-fit rounded-full border border-border bg-card p-1"
        >
            {tabs.map((tab) => (
                <button
                    key={tab.label}
                    role="tab"
                    type="button"
                    aria-selected={value === tab.value}
                    onClick={() => onChange(tab.value)}
                    className={cn(
                        "relative rounded-full px-4 py-2 text-sm font-semibold transition-colors sm:px-5",
                        value === tab.value
                            ? "text-background"
                            : "text-muted-foreground hover:text-foreground",
                    )}
                >
                    {value === tab.value && (
                        <motion.span
                            layoutId="world-tab"
                            className="absolute inset-0 -z-0 rounded-full bg-foreground"
                            transition={{
                                type: "spring",
                                stiffness: 400,
                                damping: 34,
                            }}
                        />
                    )}
                    <span className="relative">{tab.label}</span>
                </button>
            ))}
        </div>
    );
}

function SortSelect({
    value,
    onChange,
}: {
    value: SortKey;
    onChange: (sort: SortKey) => void;
}) {
    const { t } = useLocale();
    const options: { value: SortKey; label: string }[] = [
        { value: "featured", label: t("shop.sortFeatured") },
        { value: "newest", label: t("shop.sortNewest") },
        { value: "price-asc", label: t("shop.sortPriceAsc") },
        { value: "price-desc", label: t("shop.sortPriceDesc") },
    ];

    return (
        <label className="relative">
            <span className="sr-only">{t("shop.sort")}</span>
            <select
                value={value}
                onChange={(event) => onChange(event.target.value as SortKey)}
                className="h-10 cursor-pointer appearance-none rounded-full bg-secondary ps-4 pe-9 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        </label>
    );
}

function FilterGroup({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <fieldset className="border-b border-border py-5 first:pt-0">
            <legend className="float-start mb-3 w-full text-sm font-semibold">
                {title}
            </legend>
            <div className="clear-both">{children}</div>
        </fieldset>
    );
}

function CheckRow({
    checked,
    onChange,
    children,
    count,
}: {
    checked: boolean;
    onChange: () => void;
    children: ReactNode;
    count?: number;
}) {
    return (
        <label className="group flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1.5 text-sm transition-colors hover:bg-secondary">
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                className="peer sr-only"
            />
            <span
                className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                    checked
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input",
                )}
            >
                {checked && <Check className="size-3.5" strokeWidth={3} />}
            </span>
            <span className="flex-1">{children}</span>
            {count !== undefined && (
                <span className="text-xs text-muted-foreground tabular-nums">
                    {count}
                </span>
            )}
        </label>
    );
}

function FilterPanel({
    filters,
    update,
    showWorld = false,
}: {
    filters: Filters;
    update: (patch: Partial<Filters>) => void;
    showWorld?: boolean;
}) {
    const { t, price } = useLocale();
    const families = availableFamilies();
    // Counts ignore the group's own selection, so they show what each option would add.
    const base = applyFilters({ ...filters, brands: [] });
    const brandCount = (slug: string | null) =>
        base.filter((p) => p.brand === slug).length;

    return (
        <div>
            {showWorld && (
                <FilterGroup title={t("shop.world")}>
                    <WorldTabs
                        value={filters.world}
                        onChange={(world) => update({ world, categories: [] })}
                    />
                </FilterGroup>
            )}

            <FilterGroup title={t("shop.color")}>
                <div className="flex flex-wrap gap-2">
                    {families.map((family: ColorFamily) => {
                        const hex = colorFamilies.find(
                            (f) => f.id === family,
                        )!.hex;
                        const selected = filters.colors.includes(family);

                        return (
                            <button
                                key={family}
                                type="button"
                                aria-pressed={selected}
                                title={t(`family.${family}`)}
                                aria-label={t(`family.${family}`)}
                                onClick={() =>
                                    update({
                                        colors: toggle(filters.colors, family),
                                    })
                                }
                                className={cn(
                                    "rounded-full p-[3px] ring-offset-background transition-all",
                                    selected
                                        ? "ring-2 ring-foreground"
                                        : "ring-1 ring-transparent hover:ring-border",
                                )}
                            >
                                <span
                                    className="block size-7 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
                                    style={{
                                        background:
                                            family === "clear"
                                                ? "repeating-conic-gradient(#d7dde2 0% 25%, #fff 0% 50%) 50% / 8px 8px"
                                                : `radial-gradient(circle at 30% 30%, color-mix(in oklch, ${hex}, white 30%), ${hex} 60%)`,
                                    }}
                                />
                            </button>
                        );
                    })}
                </div>
            </FilterGroup>

            <FilterGroup title={t("shop.brand")}>
                <div className="-mx-2 space-y-0.5">
                    {brands.map((brand) => (
                        <CheckRow
                            key={brand.slug}
                            checked={filters.brands.includes(brand.slug)}
                            onChange={() =>
                                update({
                                    brands: toggle(filters.brands, brand.slug),
                                })
                            }
                            count={brandCount(brand.slug)}
                        >
                            {brand.name}
                        </CheckRow>
                    ))}
                    <CheckRow
                        checked={filters.brands.includes("none")}
                        onChange={() =>
                            update({ brands: toggle(filters.brands, "none") })
                        }
                        count={brandCount(null)}
                    >
                        {t("brand.none")}
                    </CheckRow>
                </div>
            </FilterGroup>

            <FilterGroup title={t("shop.price")}>
                <div className="flex flex-wrap gap-2">
                    {[null, ...PRICE_STEPS].map((step) => (
                        <button
                            key={step ?? "any"}
                            type="button"
                            aria-pressed={filters.maxPrice === step}
                            onClick={() => update({ maxPrice: step })}
                            className={cn(
                                "rounded-full border px-3 py-1.5 text-xs font-medium tabular-nums transition-colors",
                                filters.maxPrice === step
                                    ? "border-foreground bg-foreground text-background"
                                    : "border-border hover:border-foreground/40",
                            )}
                        >
                            {step
                                ? t("shop.under", { price: price(step) })
                                : t("shop.anyPrice")}
                        </button>
                    ))}
                </div>
            </FilterGroup>

            <FilterGroup title={t("shop.offers")}>
                <div className="-mx-2">
                    <CheckRow
                        checked={filters.onSale}
                        onChange={() => update({ onSale: !filters.onSale })}
                    >
                        {t("shop.onSale")}
                    </CheckRow>
                </div>
            </FilterGroup>

            {countActiveFilters(filters) > 0 && (
                <button
                    type="button"
                    onClick={() =>
                        update({
                            ...emptyFilters,
                            q: filters.q,
                            sort: filters.sort,
                        })
                    }
                    className="mt-5 text-sm font-semibold text-primary hover:underline"
                >
                    {t("shop.clear")}
                </button>
            )}
        </div>
    );
}

function ActiveChips({
    filters,
    update,
}: {
    filters: Filters;
    update: (patch: Partial<Filters>) => void;
}) {
    const { t, tr, price } = useLocale();
    const chips: { key: string; label: string; remove: () => void }[] = [
        ...filters.categories.map((slug) => ({
            key: `c-${slug}`,
            label: tr(getCategory(slug)?.name),
            remove: () =>
                update({
                    categories: filters.categories.filter((c) => c !== slug),
                }),
        })),
        ...filters.brands.map((slug) => ({
            key: `b-${slug}`,
            label:
                slug === "none"
                    ? t("brand.none")
                    : (getBrand(slug)?.name ?? slug),
            remove: () =>
                update({ brands: filters.brands.filter((b) => b !== slug) }),
        })),
        ...filters.colors.map((family) => ({
            key: `f-${family}`,
            label: t(`family.${family}`),
            remove: () =>
                update({ colors: filters.colors.filter((c) => c !== family) }),
        })),
        ...(filters.maxPrice
            ? [
                  {
                      key: "max",
                      label: t("shop.under", {
                          price: price(filters.maxPrice),
                      }),
                      remove: () => update({ maxPrice: null }),
                  },
              ]
            : []),
        ...(filters.onSale
            ? [
                  {
                      key: "sale",
                      label: t("shop.onSale"),
                      remove: () => update({ onSale: false }),
                  },
              ]
            : []),
    ];

    return (
        <AnimatePresence>
            {chips.map((chip) => (
                <motion.button
                    key={chip.key}
                    type="button"
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={chip.remove}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground"
                >
                    {chip.label}
                    <X className="size-3" />
                </motion.button>
            ))}
        </AnimatePresence>
    );
}

function EmptyState({ onClear }: { onClear: () => void }) {
    const { t } = useLocale();

    return (
        <div className="flex flex-col items-center rounded-[2rem] border border-dashed border-border px-6 py-20 text-center">
            <div className="w-40 opacity-80">
                <ProductArt art={{ kind: "cable" }} color="#8b9099" />
            </div>
            <h2 className="mt-6 text-2xl font-bold">{t("shop.empty")}</h2>
            <p className="mt-2 max-w-sm text-muted-foreground">
                {t("shop.emptyText")}
            </p>
            <button
                type="button"
                onClick={onClear}
                className={buttonClass("primary", "md", "mt-6")}
            >
                {t("shop.clear")}
            </button>
        </div>
    );
}
