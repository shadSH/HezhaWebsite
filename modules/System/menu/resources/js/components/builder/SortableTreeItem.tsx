import type { AnimateLayoutChanges } from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { TFunction } from "i18next";
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    ChevronRight,
    ExternalLink,
    EyeOff,
    GripVertical,
    IndentDecrease,
    IndentIncrease,
    Pencil,
    Trash2,
} from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { FlatItem, MoveDirection } from "./tree";

/** Accent per level so the hierarchy is visible at a glance. */
const LEVEL_ACCENTS = [
    "border-s-primary",
    "border-s-sky-500",
    "border-s-violet-500",
    "border-s-amber-500",
];

export function itemTitle(item: Pick<FlatItem, "title">, lang: string): string {
    return item.title?.[lang] || item.title?.en || "—";
}

type RowProps = {
    item: FlatItem;
    depth: number;
    indentationWidth: number;
    lang: string;
    t: TFunction;
    childCount: number;
    collapsed?: boolean;
    /** Placeholder shown where the dragged item will be dropped. */
    ghost?: boolean;
    /** The copy that follows the pointer while dragging. */
    clone?: boolean;
    canMove?: Record<MoveDirection, boolean>;
    onMove?: (direction: MoveDirection) => void;
    onToggle?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    handleProps?: Record<string, unknown>;
    wrapperRef?: (node: HTMLLIElement | null) => void;
    style?: CSSProperties;
};

export function TreeItemRow({
    item,
    depth,
    indentationWidth,
    lang,
    t,
    childCount,
    collapsed = false,
    ghost = false,
    clone = false,
    canMove,
    onMove,
    onToggle,
    onEdit,
    onDelete,
    handleProps,
    wrapperRef,
    style,
}: RowProps) {
    const moves: { direction: MoveDirection; label: string; icon: ReactNode }[] = [
        { direction: "up", label: t("menus.builder.move_up", "Move up"), icon: <ArrowUp /> },
        { direction: "down", label: t("menus.builder.move_down", "Move down"), icon: <ArrowDown /> },
        {
            direction: "indent",
            label: t("menus.builder.indent", "Make submenu of the item above"),
            icon: <IndentIncrease className="rtl:-scale-x-100" />,
        },
        {
            direction: "outdent",
            label: t("menus.builder.outdent", "Move out of submenu"),
            icon: <IndentDecrease className="rtl:-scale-x-100" />,
        },
    ];

    const typeLabels: Record<FlatItem["type"], string> = {
        custom: t("menus.custom", "Custom link"),
        category: t("menus.category", "Category"),
        page: t("menus.page", "Page"),
    };

    return (
        <li
            ref={wrapperRef}
            style={{
                ...style,
                paddingInlineStart: clone ? 0 : depth * indentationWidth,
            }}
            className="list-none"
            aria-level={depth + 1}
            role="treeitem"
        >
            <div
                className={cn(
                    "group @container flex min-w-0 items-center gap-1.5 rounded-lg border border-s-4 bg-card px-1.5 py-1.5 shadow-xs transition-colors",
                    LEVEL_ACCENTS[depth % LEVEL_ACCENTS.length],
                    ghost &&
                        "border-dashed border-primary/60 bg-primary/5 opacity-70 [&>*]:invisible",
                    clone && "w-80 max-w-[80vw] shadow-lg ring-2 ring-primary/40",
                    item.status === "inactive" && !ghost && "bg-muted/60",
                )}
            >
                <button
                    type="button"
                    className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground active:cursor-grabbing"
                    aria-label={t("menus.builder.drag", "Drag to move")}
                    title={t("menus.builder.drag", "Drag to move")}
                    {...handleProps}
                >
                    <GripVertical className="size-4" />
                </button>

                {childCount > 0 && !clone ? (
                    <button
                        type="button"
                        onClick={onToggle}
                        className="flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground"
                        aria-label={
                            collapsed
                                ? t("menus.builder.expand", "Expand")
                                : t("menus.builder.collapse", "Collapse")
                        }
                        aria-expanded={!collapsed}
                    >
                        <ChevronRight
                            className={cn(
                                "size-4 transition-transform rtl:-scale-x-100",
                                !collapsed && "rotate-90 rtl:-rotate-90",
                            )}
                        />
                    </button>
                ) : (
                    <span className="w-6 shrink-0" />
                )}

                <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-2">
                        <span className="truncate font-medium">
                            {itemTitle(item, lang)}
                        </span>
                        {item.target === "_blank" && (
                            <ExternalLink
                                className="size-3.5 shrink-0 text-muted-foreground"
                                aria-label={t("menus._blank", "New window")}
                            />
                        )}
                        {item.status === "inactive" && (
                            <Badge variant="outline" className="gap-1 text-muted-foreground">
                                <EyeOff className="size-3" />
                                {t("menus.builder.hidden", "Hidden")}
                            </Badge>
                        )}
                        {clone && childCount > 0 && (
                            <Badge>
                                +{childCount}
                            </Badge>
                        )}
                    </div>
                    <div className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                        <span className="shrink-0">{typeLabels[item.type]}</span>
                        {item.url && (
                            <>
                                <span aria-hidden>·</span>
                                <span className="truncate" dir="ltr">
                                    {item.url}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {!clone && canMove && onMove && (
                    <div className="flex shrink-0 items-center gap-0.5">
                        {/* Wide rows: one button per move. */}
                        <div className="hidden items-center gap-0.5 opacity-60 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 @xl:flex">
                            {moves.map((move) => (
                                <IconButton
                                    key={move.direction}
                                    label={move.label}
                                    disabled={!canMove[move.direction]}
                                    onClick={() => onMove(move.direction)}
                                >
                                    {move.icon}
                                </IconButton>
                            ))}
                            <span className="mx-1 h-5 w-px bg-border" aria-hidden />
                        </div>

                        {/* Narrow rows: the moves are in a menu. */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-8 text-muted-foreground @xl:hidden [&_svg]:size-4"
                                    aria-label={t("menus.builder.move", "Move")}
                                    title={t("menus.builder.move", "Move")}
                                >
                                    <ArrowUpDown />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {moves.map((move) => (
                                    <DropdownMenuItem
                                        key={move.direction}
                                        disabled={!canMove[move.direction]}
                                        onSelect={() => onMove(move.direction)}
                                    >
                                        {move.icon}
                                        {move.label}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <IconButton label={t("common.edit", "Edit")} onClick={onEdit}>
                            <Pencil />
                        </IconButton>
                        <IconButton
                            label={t("common.delete", "Delete")}
                            onClick={onDelete}
                            className="hover:bg-destructive/10 hover:text-destructive"
                        >
                            <Trash2 />
                        </IconButton>
                    </div>
                )}
            </div>
        </li>
    );
}

function IconButton({
    label,
    children,
    className,
    ...props
}: {
    label: string;
    children: ReactNode;
    className?: string;
    disabled?: boolean;
    onClick?: () => void;
}) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn("size-8 text-muted-foreground [&_svg]:size-4", className)}
            aria-label={label}
            title={label}
            {...props}
        >
            {children}
        </Button>
    );
}

// Don't animate the list while sorting; it fights the drop projection.
const animateLayoutChanges: AnimateLayoutChanges = ({ isSorting, wasDragging }) =>
    !(isSorting || wasDragging);

type SortableProps = Omit<RowProps, "handleProps" | "wrapperRef" | "style" | "ghost">;

export function SortableTreeItem(props: SortableProps) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: props.item.id, animateLayoutChanges });

    return (
        <TreeItemRow
            {...props}
            ghost={isDragging}
            wrapperRef={setNodeRef}
            handleProps={{ ...attributes, ...listeners }}
            style={{
                transform: CSS.Translate.toString(transform),
                transition,
            }}
        />
    );
}
