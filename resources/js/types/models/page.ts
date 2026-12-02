/**
 * A content page that can be linked from a menu (optional "pages" prop of the
 * menu builder; no pages module exists yet).
 */
export type Page = {
    id: number;
    slug: string;
    title: Record<string, string>;
};
