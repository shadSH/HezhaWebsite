import type { ComponentType } from "react";

type PageLoader = () => Promise<unknown>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PageComponent = ComponentType<any>;

/**
 * Matches the page name inside a glob key:
 *   "./pages/admin/dashboard.tsx"                              -> "admin/dashboard"
 *   "../../modules/System/menu/resources/js/pages/menu/index.tsx" -> "menu/index"
 */
const PAGE_PATH = /(?:^\.\/|\/resources\/js\/)pages\/(.+)\.tsx$/;

/**
 * Builds an Inertia `resolve` callback from one or more `import.meta.glob`
 * results. Page names must match `Inertia::render()` exactly, and two files
 * resolving to the same name is an error instead of a silent first-match.
 */
export function createPageResolver(
    ...globs: Record<string, PageLoader>[]
): (name: string) => Promise<PageComponent> {
    const pages = new Map<string, { path: string; load: PageLoader }>();

    for (const glob of globs) {
        for (const [path, load] of Object.entries(glob)) {
            const name = path.match(PAGE_PATH)?.[1];

            if (!name) {
                continue;
            }

            const existing = pages.get(name);

            if (existing) {
                throw new Error(
                    `Duplicate Inertia page "${name}": ${existing.path} and ${path}`,
                );
            }

            pages.set(name, { path, load });
        }
    }

    return (name: string) => {
        const page = pages.get(name);

        if (!page) {
            throw new Error(`Inertia page not found: ${name}`);
        }

        return page
            .load()
            .then((module) => (module as { default: PageComponent }).default);
    };
}
