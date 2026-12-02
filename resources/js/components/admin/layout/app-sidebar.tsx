import { NavFooter } from "@/components/admin/navigation/nav-footer";
import { NavMain } from "@/components/admin/navigation/nav-main";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { NavItem, NavGroup, SharedData } from "@/types";
import { Link, usePage } from "@inertiajs/react";
import {
    LayoutGrid,
    Users,
    UserCog,
    ShieldCheck,
    Languages,
    Tags,
    Settings,
    List,
} from "lucide-react";
import AppLogo from "../app-logo";
import { useDirection } from "@/hooks/use-direction";
import { useSystemTranslation } from "@/hooks/use-translation";

const footerNavItems: NavItem[] = [];

export function AppSidebar() {
    const { props } = usePage<SharedData>();
    const userPermissions = props.auth?.permissions || [];
    const { t } = useSystemTranslation();
    const allNavItems: (NavItem | NavGroup)[] = [
        {
            title: t("navigation.dashboard"),
            href: "/system/dashboard",
            icon: LayoutGrid,
            permission: "view-dashboard",
        },
        {
            title: t("navigation.categories"),
            href: "/system/categories",
            icon: Tags,
            permission: "view-category",
        },
        {
            title: t("navigation.menus"),
            href: "/system/menus",
            icon: List,
            permission: "view-menu",
        },
        {
            title: t("navigation.admin_management"),
            icon: Users,
            items: [
                {
                    title: t("navigation.admins"),
                    href: "/system/admins",
                    icon: Users,
                    permission: "view-admin",
                },
                {
                    title: t("navigation.roles"),
                    href: "/system/roles",
                    icon: UserCog,
                    permission: "view-role",
                },
                {
                    title: t("navigation.permissions"),
                    href: "/system/permissions",
                    icon: ShieldCheck,
                    permission: "view-permission",
                },
            ],
        },
        {
            title: t("navigation.translations"),
            href: "/system/translations",
            icon: Languages,
            permission: "view-translation",
        },
        {
            title: t("navigation.settings"),
            href: "/system/settings",
            icon: Settings,
            permission: "view-setting",
        },
    ];

    const filteredNavItems = allNavItems.filter((item) => {
        if ("items" in item) {
            // For groups, check if any item has permission
            return item.items.some(
                (subItem) =>
                    !subItem.permission ||
                    userPermissions.includes(subItem.permission),
            );
        } else {
            // For individual items, check permission directly
            return (
                !item.permission || userPermissions.includes(item.permission)
            );
        }
    });

    const { direction } = useDirection();

    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            side={direction === "rtl" ? "right" : "left"}
        >
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/system/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={filteredNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
            </SidebarFooter>
        </Sidebar>
    );
}
