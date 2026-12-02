import "../css/website.css";

import { createInertiaApp } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
import { initializeTheme } from "./hooks/use-appearance";
import { initializeDirection } from "./hooks/use-direction";
import { initI18n } from "./i18n";
import { createPageResolver } from "./lib/pages";
import { site } from "../../modules/Website/App/resources/js/data/site";

const resolvePage = createPageResolver(
    import.meta.glob("../../modules/Website/**/resources/js/pages/**/*.tsx"),
);

function bootstrap() {
    createInertiaApp({
        title: (title) => (title ? `${title} · ${site.name}` : site.name),
        resolve: resolvePage,
        setup({ el, App, props }) {
            createRoot(el).render(<App {...props} />);
        },
        progress: {
            color: "#ff6a2b",
        },
    });

    initializeTheme();
    initializeDirection(document.documentElement.lang.split("-")[0]);
}

// Wait for translations so the page never flashes raw translation keys.
initI18n(["website"]).then(bootstrap, bootstrap);
