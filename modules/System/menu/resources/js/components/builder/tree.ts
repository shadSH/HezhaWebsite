import { arrayMove } from "@dnd-kit/sortable";
import type { MenuItem } from "@/types/models/menu";

/**
 * Pure helpers for the menu builder. The menu is kept as a nested tree;
 * it is flattened (with depth and parent) for rendering and drag and drop.
 *
 * Depth is counted from 0: a top-level item is 0, its submenu 1 and that
 * submenu's submenu 2 (the default maximum, see MenuItem::MAX_DEPTH).
 */

export type ItemId = MenuItem["id"];

export type TreeItem = Omit<MenuItem, "children"> & { children: TreeItem[] };

export type FlatItem = TreeItem & {
    parentId: ItemId | null;
    depth: number;
    /** Position among its siblings. */
    index: number;
};

export type MoveDirection = "up" | "down" | "indent" | "outdent";

export type Projection = {
    depth: number;
    parentId: ItemId | null;
};

const key = (id: ItemId) => String(id);

/** Make sure every item has a children array. */
export function normalizeTree(items: MenuItem[] = []): TreeItem[] {
    return items.map((item) => ({
        ...item,
        children: normalizeTree(item.children ?? []),
    }));
}

export function flattenTree(
    items: TreeItem[],
    parentId: ItemId | null = null,
    depth = 0,
): FlatItem[] {
    return items.flatMap((item, index) => [
        { ...item, parentId, depth, index },
        ...flattenTree(item.children, item.id, depth + 1),
    ]);
}

function toTreeNode(item: FlatItem): TreeItem {
    const node: Partial<FlatItem> = { ...item, children: [] };
    delete node.parentId;
    delete node.depth;
    delete node.index;

    return node as TreeItem;
}

/**
 * Rebuild the tree from a flat list in display order. Children are attached
 * by parentId, so a child listed before its parent (after a drop) still ends
 * up under it.
 */
export function buildTree(flatItems: FlatItem[]): TreeItem[] {
    const nodes = new Map(
        flatItems.map((item) => [key(item.id), toTreeNode(item)] as const),
    );
    const root: TreeItem[] = [];

    for (const item of flatItems) {
        const node = nodes.get(key(item.id))!;
        const parent =
            item.parentId === null ? undefined : nodes.get(key(item.parentId));

        (parent ? parent.children : root).push(node);
    }

    return root;
}

/** Number of levels below the item (0 when it has no children). */
export function subtreeHeight(item: TreeItem): number {
    return item.children.length === 0
        ? 0
        : 1 + Math.max(...item.children.map(subtreeHeight));
}

export function countDescendants(item: TreeItem): number {
    return item.children.reduce(
        (total, child) => total + 1 + countDescendants(child),
        0,
    );
}

export function findItem(items: TreeItem[], id: ItemId): TreeItem | undefined {
    for (const item of items) {
        if (item.id === id) {
            return item;
        }

        const found = findItem(item.children, id);

        if (found) {
            return found;
        }
    }

    return undefined;
}

/** Hide the descendants of the given items (collapsed, or being dragged). */
export function removeChildrenOf(items: FlatItem[], ids: ItemId[]): FlatItem[] {
    const excluded = new Set(ids.map(key));

    return items.filter((item) => {
        if (item.parentId !== null && excluded.has(key(item.parentId))) {
            if (item.children.length > 0) {
                excluded.add(key(item.id));
            }

            return false;
        }

        return true;
    });
}

/**
 * Where the dragged item would land: dragging up/down picks the position,
 * dragging sideways by `indentationWidth` pixels changes the level.
 */
export function getProjection(
    items: FlatItem[],
    activeId: ItemId,
    overId: ItemId,
    dragOffset: number,
    indentationWidth: number,
    maxDepth: number,
): Projection | null {
    const overIndex = items.findIndex(({ id }) => id === overId);
    const activeIndex = items.findIndex(({ id }) => id === activeId);
    const activeItem = items[activeIndex];

    if (overIndex === -1 || !activeItem) {
        return null;
    }

    const newItems = arrayMove(items, activeIndex, overIndex);
    const previousItem = newItems[overIndex - 1];
    const nextItem = newItems[overIndex + 1];

    const projectedDepth =
        activeItem.depth + Math.round(dragOffset / indentationWidth);

    // Its own children move with it, so they must still fit under the limit.
    const deepestAllowed = maxDepth - subtreeHeight(activeItem);
    const max = Math.min(previousItem ? previousItem.depth + 1 : 0, deepestAllowed);
    const min = Math.min(nextItem ? nextItem.depth : 0, max);

    const depth = Math.max(min, Math.min(projectedDepth, max));

    return { depth, parentId: parentIdAt(depth) };

    function parentIdAt(depth: number): ItemId | null {
        if (depth === 0 || !previousItem) {
            return null;
        }

        if (depth === previousItem.depth) {
            return previousItem.parentId;
        }

        if (depth > previousItem.depth) {
            return previousItem.id;
        }

        return (
            newItems
                .slice(0, overIndex)
                .reverse()
                .find((item) => item.depth === depth)?.parentId ?? null
        );
    }
}

/** Apply a drag and drop that ended over `overId` with the given projection. */
export function applyDrop(
    items: TreeItem[],
    activeId: ItemId,
    overId: ItemId,
    projection: Projection,
): TreeItem[] {
    const flat = flattenTree(items);
    const activeIndex = flat.findIndex(({ id }) => id === activeId);
    const overIndex = flat.findIndex(({ id }) => id === overId);

    if (activeIndex === -1 || overIndex === -1) {
        return items;
    }

    flat[activeIndex] = {
        ...flat[activeIndex],
        depth: projection.depth,
        parentId: projection.parentId,
    };

    return buildTree(arrayMove(flat, activeIndex, overIndex));
}

type Location = {
    siblings: TreeItem[];
    index: number;
    parent: TreeItem | null;
    depth: number;
};

function locate(
    items: TreeItem[],
    id: ItemId,
    parent: TreeItem | null = null,
    depth = 0,
): Location | null {
    const index = items.findIndex((item) => item.id === id);

    if (index !== -1) {
        return { siblings: items, index, parent, depth };
    }

    for (const item of items) {
        const found = locate(item.children, id, item, depth + 1);

        if (found) {
            return found;
        }
    }

    return null;
}

/** Whether the button for a move should be enabled. */
export function canMove(
    items: TreeItem[],
    id: ItemId,
    direction: MoveDirection,
    maxDepth: number,
): boolean {
    const at = locate(items, id);

    if (!at) {
        return false;
    }

    const item = at.siblings[at.index];

    switch (direction) {
        case "up":
            return at.index > 0;
        case "down":
            return at.index < at.siblings.length - 1;
        case "indent":
            return at.index > 0 && at.depth + 1 + subtreeHeight(item) <= maxDepth;
        case "outdent":
            return at.parent !== null;
    }
}

/**
 * Move an item with the toolbar buttons:
 * up/down among its siblings, indent = become a submenu of the item above,
 * outdent = move out of its parent (placed right after it).
 */
export function moveItem(
    items: TreeItem[],
    id: ItemId,
    direction: MoveDirection,
    maxDepth: number,
): TreeItem[] {
    if (!canMove(items, id, direction, maxDepth)) {
        return items;
    }

    const tree = structuredClone(items);
    const at = locate(tree, id)!;
    const [item] = at.siblings.splice(at.index, 1);

    switch (direction) {
        case "up":
            at.siblings.splice(at.index - 1, 0, item);
            break;
        case "down":
            at.siblings.splice(at.index + 1, 0, item);
            break;
        case "indent":
            at.siblings[at.index - 1].children.push(item);
            break;
        case "outdent": {
            const parentAt = locate(tree, at.parent!.id)!;
            parentAt.siblings.splice(parentAt.index + 1, 0, item);
            break;
        }
    }

    return tree;
}

export function updateItem(
    items: TreeItem[],
    id: ItemId,
    changes: Partial<Omit<TreeItem, "id" | "children">>,
): TreeItem[] {
    return items.map((item) =>
        item.id === id
            ? { ...item, ...changes }
            : { ...item, children: updateItem(item.children, id, changes) },
    );
}

/** Remove an item together with its submenus. */
export function removeItem(items: TreeItem[], id: ItemId): TreeItem[] {
    return items
        .filter((item) => item.id !== id)
        .map((item) => ({ ...item, children: removeItem(item.children, id) }));
}

/** The flat list the server expects (StoreMenuItemsRequest). */
export function toPayload(items: TreeItem[]) {
    return flattenTree(items).map((item) => ({
        id: item.id,
        parent_id: item.parentId,
        title: item.title,
        url: item.url,
        type: item.type,
        reference_id: item.reference_id,
        icon: item.icon,
        target: item.target,
        status: item.status,
        order: item.index,
    }));
}

/** Used to detect unsaved changes. */
export function snapshot(items: TreeItem[]): string {
    return JSON.stringify(toPayload(items));
}

let counter = 0;

/** Temporary id for an item that is not saved yet. */
export function newItemId(): string {
    counter += 1;

    return `new-${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 7)}`;
}
