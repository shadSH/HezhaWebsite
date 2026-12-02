import { AppContent } from "@/components/admin/layout/app-content";
import { AppShell } from "@/components/admin/layout/app-shell";
import { AppSidebar } from "@/components/admin/layout/app-sidebar";
import { AppSidebarHeader } from "@/components/admin/layout/app-sidebar-header";
import { type BreadcrumbItem } from "resources/js/types";
import { type PropsWithChildren } from "react";
import {
    ToastContainer,
    useToastNotification,
} from "@/hooks/useToastNotification";

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: PropsWithChildren<{ breadcrumbs?: BreadcrumbItem[] }>) {
    useToastNotification();

    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent variant="sidebar">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                {children}
            </AppContent>

            <ToastContainer />
        </AppShell>
    );
}
