import { Clock, MapPin } from "lucide-react";
import { site } from "../data/site";
import { useLocale } from "../hooks/useLocale";
import { openStatus } from "../lib/site";
import ContactActions from "./ContactActions";
import ProductArt from "./ProductArt";
import { Reveal } from "./ui";

/* ------------------------------------------------------------------ */
/* Visit banner                                                        */
/* ------------------------------------------------------------------ */

export default function VisitBanner() {
    const { t, tr } = useLocale();
    const status = openStatus();

    return (
        <section className="site-container pt-12">
            <Reveal>
                <div className="grain relative isolate overflow-hidden rounded-[2.5rem] bg-primary p-8 text-primary-foreground sm:p-12 lg:p-16">
                    <div
                        aria-hidden
                        className="absolute -end-24 -bottom-32 -z-10 w-[520px] max-w-[80%] rotate-[-18deg] opacity-90"
                    >
                        <ProductArt
                            art={{ kind: "watch", band: "sport" }}
                            color="#161618"
                            className="drop-shadow-[0_40px_40px_rgb(0_0_0/0.35)]"
                        />
                    </div>
                    <div
                        aria-hidden
                        className="absolute -start-20 -top-20 -z-10 size-72 rounded-full border-[40px] border-primary-foreground/10"
                    />

                    <div className="max-w-xl">
                        <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-1.5 text-xs font-semibold">
                            <Clock className="size-3.5" />
                            {status.open
                                ? t("hours.openNow")
                                : t("hours.closedNow")}
                            {status.today && (
                                <bdi className="tabular-nums">
                                    · {status.today.open} – {status.today.close}
                                </bdi>
                            )}
                        </span>
                        <h2 className="mt-6 text-4xl font-black tracking-tight text-balance sm:text-6xl">
                            {t("home.visit.title")}{" "}
                            <span className="font-serif font-normal italic rtl:not-italic">
                                {t("home.visit.accent")}
                            </span>
                        </h2>
                        <p className="mt-5 max-w-md text-lg opacity-80">
                            {t("home.visit.text")}
                        </p>
                        <p className="mt-6 flex items-start gap-2 text-sm font-medium">
                            <MapPin className="mt-0.5 size-4 shrink-0" />
                            {tr(site.address)}
                        </p>
                        <ContactActions className="mt-8 [&>a:first-child]:bg-primary-foreground [&>a:first-child]:text-primary [&>a:first-child]:shadow-none [&>a]:border-primary-foreground/25" />
                    </div>
                </div>
            </Reveal>
        </section>
    );
}
