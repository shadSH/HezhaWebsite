import { createInertiaApp } from "@inertiajs/react";
import createServer from "@inertiajs/react/server";
import ReactDOMServer from "react-dom/server";
import { type RouteName, route } from "ziggy-js";
import { createPageResolver } from "./lib/pages";

const appName = import.meta.env.VITE_APP_NAME || "Laravel";

// One SSR server renders both the admin panel and the public website,
// so it needs every page (core pages and all modules).
const resolvePage = createPageResolver(
    import.meta.glob("./pages/**/*.tsx"),
    import.meta.glob("../../modules/**/resources/js/pages/**/*.tsx"),
);

createServer((page) =>
    createInertiaApp({
        page,
        render: ReactDOMServer.renderToString,
        title: (title) => `${title} - ${appName}`,
        resolve: resolvePage,
        setup: ({ App, props }) => {
            /* eslint-disable */
            // @ts-expect-error
            global.route<RouteName> = (name, params, absolute) =>
                route(name, params as any, absolute, {
                    // @ts-expect-error
                    ...page.props.ziggy,
                    // @ts-expect-error
                    location: new URL(page.props.ziggy.location),
                });
            /* eslint-enable */

            return <App {...props} />;
        },
    }),
);
