import { Breadcrumbs } from "@/components/admin/layout/breadcrumbs";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { type BreadcrumbItem as BreadcrumbItemType } from "@/types";
import ThemeToggle from "@/components/admin/ThemeToggle";
import ProfileDropdown from "@/components/admin/navigation/ProfileDropdown";
import LanguageSwitcher from "@/components/admin/languageSwitcher";
import { Home } from "lucide-react";
import { Link } from "@inertiajs/react";

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header className="border-sidebar-border/50 flex h-16 shrink-0 items-center justify-between border-b px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            {/* LEFT: Sidebar + Breadcrumbs */}
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            {/* RIGHT: Theme toggle + user avatar */}
            <div className="flex items-center gap-3">
                <Link href="/" target="_blank" rel="noopener noreferrer">
                    <Home className="h-5 w-5 text-muted-foreground hover:text-primary transition" />
                </Link>
                <LanguageSwitcher />
                <ThemeToggle />
                <ProfileDropdown />
            </div>
        </header>
    );
}
