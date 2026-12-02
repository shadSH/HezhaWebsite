import * as Dialog from "@radix-ui/react-dialog";
import { Link, router } from "@inertiajs/react";
import { ArrowUpRight, CornerDownLeft, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { route } from "ziggy-js";
import { useLocale } from "../hooks/useLocale";
import { getColor, searchProducts } from "../lib/catalog";
import { categories, products } from "../data/catalog";
import ProductArt from "./ProductArt";

/** Full-screen product search (opened from the header, or with "/" and Ctrl/⌘+K). */
export default function SearchDialog({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const { t, tr, price } = useLocale();
    const [query, setQuery] = useState("");

    const results = useMemo(
        () => (query.trim() ? searchProducts(query).slice(0, 7) : []),
        [query],
    );
    const suggestions = useMemo(
        () => products.filter((p) => p.isFeatured).slice(0, 4),
        [],
    );

    const seeAll = () => {
        onOpenChange(false);
        router.visit(
            route("website.products") +
                `?q=${encodeURIComponent(query.trim())}`,
        );
    };

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(value) => {
                onOpenChange(value);
                if (!value) setQuery("");
            }}
        >
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-[60] bg-background/70 backdrop-blur-xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <Dialog.Content
                    className="fixed inset-x-3 top-3 z-[61] mx-auto max-w-2xl overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-2xl outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-top-4 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-4 sm:top-[12vh]"
                    aria-describedby={undefined}
                >
                    <Dialog.Title className="sr-only">
                        {t("search.title")}
                    </Dialog.Title>
                    <form
                        className="flex items-center gap-3 border-b border-border px-5"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (results[0] && results.length === 1) {
                                onOpenChange(false);
                                router.visit(
                                    route("website.products.show", {
                                        slug: results[0].slug,
                                    }),
                                );
                            } else if (query.trim()) {
                                seeAll();
                            }
                        }}
                    >
                        <Search className="size-5 shrink-0 text-muted-foreground" />
                        <input
                            autoFocus
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder={t("search.placeholder")}
                            className="h-16 w-full bg-transparent text-lg outline-none placeholder:text-muted-foreground/70"
                        />
                        <Dialog.Close
                            className="grid size-9 shrink-0 place-items-center rounded-full hover:bg-secondary"
                            aria-label={t("common.close")}
                        >
                            <X className="size-4" />
                        </Dialog.Close>
                    </form>

                    <div className="max-h-[65vh] overflow-y-auto p-3">
                        {query.trim() === "" ? (
                            <div className="p-2">
                                <p className="px-2 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase rtl:tracking-normal">
                                    {t("search.popular")}
                                </p>
                                <div className="mt-3 flex flex-wrap gap-2 px-2">
                                    {categories.map((category) => (
                                        <Link
                                            key={category.slug}
                                            href={
                                                route("website.products") +
                                                `?category=${category.slug}`
                                            }
                                            onClick={() => onOpenChange(false)}
                                            className="rounded-full border border-border px-3.5 py-1.5 text-sm transition-colors hover:border-primary hover:text-primary"
                                        >
                                            {tr(category.name)}
                                        </Link>
                                    ))}
                                </div>
                                <p className="mt-6 px-2 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase rtl:tracking-normal">
                                    {t("search.featured")}
                                </p>
                                <ResultList
                                    items={suggestions}
                                    onPick={() => onOpenChange(false)}
                                    tr={tr}
                                    price={price}
                                />
                            </div>
                        ) : results.length ? (
                            <>
                                <ResultList
                                    items={results}
                                    query={query}
                                    onPick={() => onOpenChange(false)}
                                    tr={tr}
                                    price={price}
                                />
                                <button
                                    type="button"
                                    onClick={seeAll}
                                    className="mt-1 flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-primary hover:bg-secondary"
                                >
                                    {t("search.seeAll")}
                                    <CornerDownLeft className="size-4 rtl:-scale-x-100" />
                                </button>
                            </>
                        ) : (
                            <div className="px-4 py-14 text-center">
                                <p className="text-lg font-semibold">
                                    {t("search.noResults")}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {t("search.noResultsHint")}
                                </p>
                            </div>
                        )}
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

function ResultList({
    items,
    query = "",
    onPick,
    tr,
    price,
}: {
    items: typeof products;
    query?: string;
    onPick: () => void;
    tr: ReturnType<typeof useLocale>["tr"];
    price: (amount: number) => string;
}) {
    return (
        <ul className="mt-2">
            {items.map((product) => {
                // Show the color that was searched for ("mint", "سوور"...), if the product has it.
                const words = query
                    .toLowerCase()
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean);
                const matching = product.variants.find((variant) =>
                    Object.values(getColor(variant.color).name).some((name) =>
                        words.some((word) => name.toLowerCase().includes(word)),
                    ),
                );
                const color = getColor((matching ?? product.variants[0]).color);

                return (
                    <li key={product.id}>
                        <Link
                            href={
                                route("website.products.show", {
                                    slug: product.slug,
                                }) + `?color=${color.id}`
                            }
                            onClick={onPick}
                            className="group flex items-center gap-4 rounded-2xl p-2 transition-colors hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-none"
                        >
                            <span
                                className="grid size-14 shrink-0 place-items-center rounded-xl p-1.5"
                                style={{
                                    background: `color-mix(in oklch, ${color.hex} 18%, var(--surface))`,
                                }}
                            >
                                <ProductArt
                                    art={product.art}
                                    color={color.hex}
                                    clear={color.family === "clear"}
                                />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium">
                                    {tr(product.name)}
                                </span>
                                <span className="text-sm text-muted-foreground tabular-nums">
                                    {price(product.price)}
                                </span>
                            </span>
                            <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
