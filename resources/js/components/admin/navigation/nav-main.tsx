import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { type NavItem, type NavGroup, SharedData } from "@/types";
import { Link, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useSystemTranslation } from "@/hooks/use-translation";

interface NavMainProps {
    items?: (NavItem | NavGroup)[];
}

/** Active when the current path (without ?query) is the item's page or below it. */
function isActivePath(href: string, currentUrl: string): boolean {
    const path = currentUrl.split("?")[0];

    return path === href || path.startsWith(`${href}/`);
}

export function NavMain({ items = [] }: NavMainProps) {
    const { url } = usePage();
    const { t } = useSystemTranslation();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{t("navigation.dashboard")}</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) =>
                    "items" in item ? (
                        <NavGroupItem
                            key={item.title}
                            group={item}
                            currentUrl={url}
                        />
                    ) : (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActivePath(item.href, url)}
                                tooltip={item.title}
                                className="h-8 text-sm"
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon && (
                                        <item.icon className="h-4 w-4" />
                                    )}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ),
                )}
            </SidebarMenu>
        </SidebarGroup>
    );
}

/**
 * A collapsible group. Its own component so each group keeps its own state
 * (hooks must not be called in a loop). It opens when one of its pages is
 * visited, but the user can still collapse it.
 */
function NavGroupItem({
    group,
    currentUrl,
}: {
    group: NavGroup;
    currentUrl: string;
}) {
    const { props } = usePage<SharedData>();
    const userPermissions = props.auth?.permissions || [];

    const visibleItems = group.items.filter(
        (item) =>
            !item.permission || userPermissions.includes(item.permission),
    );

    const isGroupActive = visibleItems.some((item) =>
        isActivePath(item.href, currentUrl),
    );

    const [isOpen, setIsOpen] = useState(isGroupActive);

    useEffect(() => {
        if (isGroupActive) {
            setIsOpen(true);
        }
    }, [isGroupActive]);

    if (visibleItems.length === 0) {
        return null;
    }

    return (
        <SidebarMenuItem>
            <Collapsible open={isOpen} onOpenChange={setIsOpen}>
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                        isActive={isGroupActive}
                        tooltip={group.title}
                        className="w-full justify-between h-8 text-sm"
                    >
                        <div className="flex items-center gap-2">
                            {group.icon && <group.icon className="h-4 w-4" />}
                            <span>{group.title}</span>
                        </div>
                        <ChevronDown
                            className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                        />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <div className="ml-4 mt-1 space-y-1">
                        {visibleItems.map((item) => (
                            <SidebarMenuButton
                                key={item.title}
                                asChild
                                isActive={isActivePath(item.href, currentUrl)}
                                tooltip={item.title}
                                className="w-full h-8 text-sm"
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon && (
                                        <item.icon className="h-4 w-4" />
                                    )}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        ))}
                    </div>
                </CollapsibleContent>
            </Collapsible>
        </SidebarMenuItem>
    );
}
