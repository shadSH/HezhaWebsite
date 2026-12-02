import "../css/app.css";

import { createInertiaApp } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
import { initializeTheme } from "./hooks/use-appearance";
import { initializeDirection } from "./hooks/use-direction";
import { initI18n } from "./i18n";
import { createPageResolver } from "./lib/pages";

const appName = import.meta.env.VITE_APP_NAME || "Laravel";

const resolvePage = createPageResolver(
    import.meta.glob("./pages/**/*.tsx"),
    import.meta.glob("../../modules/System/**/resources/js/pages/**/*.tsx"),
);

function bootstrap() {
    createInertiaApp({
        title: (title) => `${title} - ${appName}`,
        resolve: resolvePage,
        setup({ el, App, props }) {
            createRoot(el).render(<App {...props} />);
        },
        progress: {
            color: "#4B5563",
        },
    });

    initializeTheme();
    initializeDirection(document.documentElement.lang.split("-")[0]);
}

// Render once translations are loaded; if the translations API is down,
// still render (keys are shown instead of text).
initI18n(["system"]).then(bootstrap, bootstrap);
