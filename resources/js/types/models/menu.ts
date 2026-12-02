/** Fixed menu locations (see the MenuLocation enum on the server). */
export type MenuLocation = "header" | "top_navbar" | "footer" | "sidebar";

export type MenuLocationOption = {
    value: MenuLocation;
    /** English label; translated with "menus.locations.{value}". */
    label: string;
};

export type Menu = {
    id: number;
    name: Record<string, string>;
    location: MenuLocation;
    items?: MenuItem[];
    created_at: string;
    /** ISO timestamp, sent back when saving items to detect concurrent edits. */
    updated_at: string;
};

export type MenuItem = {
    /** Database id, or a temporary "new-…" id for items not saved yet. */
    id: number | string;
    menu_id: number;
    parent_id: number | string | null;

    title: Record<string, string>;

    url: string | null;

    type: "custom" | "category" | "page";
    reference_id: number | null;

    icon: string | null;
    target: "_self" | "_blank";
    order: number;
    status: "active" | "inactive";

    children?: MenuItem[];
};
