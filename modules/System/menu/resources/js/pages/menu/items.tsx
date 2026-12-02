import {
    closestCenter,
    DndContext,
    DragOverlay,
    KeyboardSensor,
    MeasuringStrategy,
    PointerSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
    type DragMoveEvent,
    type DragOverEvent,
    type DragStartEvent,
} from "@dnd-kit/core";
import {
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Head, Link, router, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    ChevronsDownUp,
    ChevronsUpDown,
    ListTree,
    Loader2,
    Save,
    Undo2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";
import { route } from "ziggy-js";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useSystemTranslation } from "@/hooks/use-translation";
import AppLayout from "@/layouts/app-layout";
import type { SharedData } from "@/types";
import type { Category } from "@/types/models/category";
import type { Menu, MenuLocationOption } from "@/types/models/menu";
import { AddItemsPanel } from "../../components/builder/AddItemsPanel";
import { MenuItemDialog } from "../../components/builder/MenuItemDialog";
import {
    itemTitle,
    SortableTreeItem,
    TreeItemRow,
} from "../../components/builder/SortableTreeItem";
import {
    applyDrop,
    canMove,
    countDescendants,
    findItem,
    flattenTree,
    getProjection,
    moveItem,
    normalizeTree,
    removeChildrenOf,
    removeItem,
    snapshot,
    toPayload,
    updateItem,
    type ItemId,
    type MoveDirection,
    type TreeItem,
} from "../../components/builder/tree";
import { locationLabel } from "../../components/menu-location";

/** Pixels the pointer has to move sideways to change the level by one. */
const INDENTATION_WIDTH = 32;

interface Props {
    menu: { data: Menu };
    categories: { data: Category[] };
    locations: MenuLocationOption[];
    /** Deepest level, counted from 0 (2 = menu, submenu, sub-submenu). */
    maxDepth: number;
}

export default function MenuItemsBuilder({
    menu,
    categories,
    locations,
    maxDepth,
}: Props) {
    const { t } = useSystemTranslation();
    const { lang } = usePage<SharedData>().props;
    const isRtl = ["ar", "ku"].includes(lang);

    const [items, setItems] = useState<TreeItem[]>(() =>
        normalizeTree(menu.data.items),
    );
    const [saved, setSaved] = useState(() =>
        snapshot(normalizeTree(menu.data.items)),
    );
    const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState<TreeItem | null>(null);
    const [deleting, setDeleting] = useState<TreeItem | null>(null);

    const [activeId, setActiveId] = useState<ItemId | null>(null);
    const [overId, setOverId] = useState<ItemId | null>(null);
    const [offsetLeft, setOffsetLeft] = useState(0);

    const dirty = snapshot(items) !== saved;
    const allItems = useMemo(() => flattenTree(items), [items]);
    const menuName = menu.data.name[lang] || menu.data.name.en;

    // ---- what is rendered ----------------------------------------------

    // Children of collapsed items, and of the item being dragged, are hidden.
    const flattenedItems = useMemo(() => {
        const hidden = allItems
            .filter(
                (item) =>
                    item.children.length > 0 &&
                    collapsed.has(String(item.id)),
            )
            .map((item) => item.id);

        return removeChildrenOf(
            allItems,
            activeId !== null ? [activeId, ...hidden] : hidden,
        );
    }, [allItems, collapsed, activeId]);

    const projected =
        activeId !== null && overId !== null
            ? getProjection(
                  flattenedItems,
                  activeId,
                  overId,
                  offsetLeft,
                  INDENTATION_WIDTH,
                  maxDepth,
              )
            : null;

    const activeItem =
        activeId !== null
            ? flattenedItems.find((item) => item.id === activeId)
            : undefined;

    // ---- drag and drop -------------------------------------------------

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const resetDrag = () => {
        setActiveId(null);
        setOverId(null);
        setOffsetLeft(0);
        document.body.style.cursor = "";
    };

    const handleDragStart = ({ active }: DragStartEvent) => {
        setActiveId(active.id as ItemId);
        setOverId(active.id as ItemId);
        document.body.style.cursor = "grabbing";
    };

    // In right-to-left languages, dragging to the left makes a submenu.
    const handleDragMove = ({ delta }: DragMoveEvent) =>
        setOffsetLeft(isRtl ? -delta.x : delta.x);

    const handleDragOver = ({ over }: DragOverEvent) =>
        setOverId((over?.id as ItemId) ?? null);

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        const projection = projected;
        resetDrag();

        if (!projection || !over) {
            return;
        }

        setItems((current) =>
            applyDrop(
                current,
                active.id as ItemId,
                over.id as ItemId,
                projection,
            ),
        );
        expand(projection.parentId);
    };

    // ---- item actions ---------------------------------------------------

    const expand = (id: ItemId | null) => {
        if (id === null) {
            return;
        }

        setCollapsed((current) => {
            const next = new Set(current);
            next.delete(String(id));
            return next;
        });
    };

    const toggle = (id: ItemId) =>
        setCollapsed((current) => {
            const next = new Set(current);

            if (next.has(String(id))) {
                next.delete(String(id));
            } else {
                next.add(String(id));
            }

            return next;
        });

    const handleMove = (id: ItemId, direction: MoveDirection) => {
        if (direction === "indent") {
            // The item above becomes the parent: make sure it is open.
            const item = allItems.find((entry) => entry.id === id);
            const newParent = allItems.find(
                (entry) =>
                    item &&
                    entry.parentId === item.parentId &&
                    entry.index === item.index - 1,
            );
            expand(newParent?.id ?? null);
        }

        setItems((current) => moveItem(current, id, direction, maxDepth));
    };

    const handleAdd = (newItems: TreeItem[]) => {
        setItems((current) => [...current, ...newItems]);
        toast.success(
            t(
                "menus.builder.added",
                "{{count}} item(s) added at the bottom. Drag them into place, then save.",
                { count: newItems.length },
            ),
        );
    };

    const confirmDelete = () => {
        if (deleting) {
            setItems((current) => removeItem(current, deleting.id));
        }

        setDeleting(null);
    };

    const discard = () => {
        setItems(normalizeTree(menu.data.items));
        setCollapsed(new Set());
    };

    // ---- saving ---------------------------------------------------------

    const savingRef = useRef(false);
    const dirtyRef = useRef(dirty);
    dirtyRef.current = dirty;

    const save = () => {
        savingRef.current = true;

        router.post(
            route("system.menus.items.store", { menu: menu.data.id }),
            {
                items: toPayload(items),
                // Lets the server refuse the save if someone else changed the menu meanwhile.
                version: menu.data.updated_at,
            },
            {
                preserveScroll: true,
                onStart: () => setSaving(true),
                onFinish: () => {
                    setSaving(false);
                    savingRef.current = false;
                },
                onSuccess: (page) => {
                    // New items now have real ids: continue from what was saved.
                    const savedMenu = (page.props.menu as { data: Menu }).data;
                    const tree = normalizeTree(savedMenu.items);
                    setItems(tree);
                    setSaved(snapshot(tree));
                },
            },
        );
    };

    // Ask before leaving the page with unsaved changes.
    useEffect(() => {
        const message = t(
            "menus.builder.leave_warning",
            "You have unsaved changes. Leave without saving?",
        );

        const removeInertiaListener = router.on("before", (event) => {
            if (
                dirtyRef.current &&
                !savingRef.current &&
                !window.confirm(message)
            ) {
                event.preventDefault();
            }
        });

        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            if (dirtyRef.current) {
                event.preventDefault();
            }
        };

        window.addEventListener("beforeunload", onBeforeUnload);

        return () => {
            removeInertiaListener();
            window.removeEventListener("beforeunload", onBeforeUnload);
        };
    }, [t]);

    // ---- view -----------------------------------------------------------

    const collapsibleIds = allItems
        .filter((item) => item.children.length > 0)
        .map((item) => String(item.id));
    const allCollapsed =
        collapsibleIds.length > 0 &&
        collapsibleIds.every((id) => collapsed.has(id));

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t("menus.menus", "Menus"),
                    href: route("system.menus.index"),
                },
                { title: menuName, href: "#" },
            ]}
        >
            <Head
                title={`${t("menus.manage_items", "Manage Items")} – ${menuName}`}
            />

            <div className="flex flex-1 flex-col gap-4 p-4">
                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <Button variant="ghost" size="icon" asChild>
                            <Link
                                href={route("system.menus.index")}
                                aria-label={t(
                                    "menus.builder.back",
                                    "Back to menus",
                                )}
                            >
                                <ArrowLeft className="rtl:-scale-x-100" />
                            </Link>
                        </Button>
                        <div className="min-w-0">
                            <h1 className="flex flex-wrap items-center gap-2 text-2xl font-bold tracking-tight">
                                <span className="truncate">{menuName}</span>
                                <Badge variant="secondary">
                                    {locationLabel(
                                        t,
                                        menu.data.location,
                                        locations,
                                    )}
                                </Badge>
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                {t(
                                    "menus.builder.subtitle",
                                    "{{count}} item(s) · up to {{levels}} levels",
                                    {
                                        count: allItems.length,
                                        levels: maxDepth + 1,
                                    },
                                )}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        {dirty && (
                            <Badge
                                variant="outline"
                                className="border-amber-500 text-amber-600"
                            >
                                {t("menus.builder.unsaved", "Unsaved changes")}
                            </Badge>
                        )}
                        <Button
                            variant="outline"
                            onClick={discard}
                            disabled={!dirty || saving}
                        >
                            <Undo2 />
                            {t("menus.builder.discard", "Discard")}
                        </Button>
                        <Button onClick={save} disabled={!dirty || saving}>
                            {saving ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <Save />
                            )}
                            {t("menus.builder.save", "Save menu")}
                        </Button>
                    </div>
                </div>

                <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
                    <div className="xl:sticky xl:top-4">
                        <AddItemsPanel
                            menuId={menu.data.id}
                            categories={categories.data}
                            lang={lang}
                            t={t}
                            onAdd={handleAdd}
                        />
                    </div>

                    <Card className="gap-0 py-0">
                        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 border-b py-4">
                            <div className="space-y-1">
                                <CardTitle className="text-base">
                                    {t(
                                        "menus.builder.structure",
                                        "Menu structure",
                                    )}
                                </CardTitle>
                                <CardDescription>
                                    {t(
                                        "menus.builder.help",
                                        "Drag the handle up or down to reorder it. Drag it sideways, or use the arrow buttons, to make it a submenu.",
                                    )}
                                </CardDescription>
                            </div>
                            {collapsibleIds.length > 0 && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                        setCollapsed(
                                            allCollapsed
                                                ? new Set()
                                                : new Set(collapsibleIds),
                                        )
                                    }
                                >
                                    {allCollapsed ? (
                                        <ChevronsUpDown />
                                    ) : (
                                        <ChevronsDownUp />
                                    )}
                                    {allCollapsed
                                        ? t(
                                              "menus.builder.expand_all",
                                              "Expand all",
                                          )
                                        : t(
                                              "menus.builder.collapse_all",
                                              "Collapse all",
                                          )}
                                </Button>
                            )}
                        </CardHeader>

                        <CardContent className="p-4">
                            {items.length === 0 ? (
                                <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-14 text-center">
                                    <ListTree className="size-8 text-muted-foreground" />
                                    <p className="font-medium">
                                        {t(
                                            "menus.builder.empty",
                                            "This menu has no items yet",
                                        )}
                                    </p>
                                    <p className="max-w-sm text-sm text-muted-foreground">
                                        {t(
                                            "menus.builder.empty_hint",
                                            "Add links, categories or pages from the panel, then arrange them here.",
                                        )}
                                    </p>
                                </div>
                            ) : (
                                <DndContext
                                    sensors={sensors}
                                    collisionDetection={closestCenter}
                                    measuring={{
                                        droppable: {
                                            strategy: MeasuringStrategy.Always,
                                        },
                                    }}
                                    onDragStart={handleDragStart}
                                    onDragMove={handleDragMove}
                                    onDragOver={handleDragOver}
                                    onDragEnd={handleDragEnd}
                                    onDragCancel={resetDrag}
                                >
                                    <SortableContext
                                        items={flattenedItems.map(
                                            (item) => item.id,
                                        )}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        <ul className="space-y-2" role="tree">
                                            {flattenedItems.map((item) => (
                                                <SortableTreeItem
                                                    key={item.id}
                                                    item={item}
                                                    depth={
                                                        item.id === activeId &&
                                                        projected
                                                            ? projected.depth
                                                            : item.depth
                                                    }
                                                    indentationWidth={
                                                        INDENTATION_WIDTH
                                                    }
                                                    lang={lang}
                                                    t={t}
                                                    childCount={
                                                        item.children.length
                                                    }
                                                    collapsed={collapsed.has(
                                                        String(item.id),
                                                    )}
                                                    canMove={{
                                                        up: canMove(items, item.id, "up", maxDepth),
                                                        down: canMove(items, item.id, "down", maxDepth),
                                                        indent: canMove(items, item.id, "indent", maxDepth),
                                                        outdent: canMove(items, item.id, "outdent", maxDepth),
                                                    }}
                                                    onMove={(direction) =>
                                                        handleMove(
                                                            item.id,
                                                            direction,
                                                        )
                                                    }
                                                    onToggle={() =>
                                                        toggle(item.id)
                                                    }
                                                    onEdit={() =>
                                                        setEditing(
                                                            findItem(
                                                                items,
                                                                item.id,
                                                            ) ?? null,
                                                        )
                                                    }
                                                    onDelete={() =>
                                                        setDeleting(
                                                            findItem(
                                                                items,
                                                                item.id,
                                                            ) ?? null,
                                                        )
                                                    }
                                                />
                                            ))}
                                        </ul>
                                    </SortableContext>

                                    {createPortal(
                                        <DragOverlay dropAnimation={null}>
                                            {activeItem ? (
                                                <ul>
                                                    <TreeItemRow
                                                        clone
                                                        item={activeItem}
                                                        depth={
                                                            projected?.depth ??
                                                            activeItem.depth
                                                        }
                                                        indentationWidth={
                                                            INDENTATION_WIDTH
                                                        }
                                                        lang={lang}
                                                        t={t}
                                                        childCount={countDescendants(
                                                            activeItem,
                                                        )}
                                                    />
                                                </ul>
                                            ) : null}
                                        </DragOverlay>,
                                        document.body,
                                    )}
                                </DndContext>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>

            <MenuItemDialog
                item={editing}
                t={t}
                onClose={() => setEditing(null)}
                onSave={(changes) => {
                    if (editing) {
                        setItems((current) =>
                            updateItem(current, editing.id, changes),
                        );
                    }

                    setEditing(null);
                }}
            />

            <Dialog
                open={deleting !== null}
                onOpenChange={(open) => !open && setDeleting(null)}
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {t(
                                "menus.builder.delete_title",
                                "Delete menu item?",
                            )}
                        </DialogTitle>
                        <DialogDescription>
                            {deleting && countDescendants(deleting) > 0
                                ? t(
                                      "menus.builder.delete_with_children",
                                      '"{{title}}" and its {{count}} submenu item(s) will be removed when you save the menu.',
                                      {
                                          title: itemTitle(deleting, lang),
                                          count: countDescendants(deleting),
                                      },
                                  )
                                : t(
                                      "menus.builder.delete_single",
                                      '"{{title}}" will be removed when you save the menu.',
                                      {
                                          title: deleting
                                              ? itemTitle(deleting, lang)
                                              : "",
                                      },
                                  )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setDeleting(null)}
                        >
                            {t("common.cancel", "Cancel")}
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            {t("common.delete", "Delete")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
