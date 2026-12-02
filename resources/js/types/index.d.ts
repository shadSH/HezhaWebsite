import { LucideIcon } from "lucide-react";
import type { Config } from "ziggy-js";
import { Lang } from "@/types/lang";
import { SocialMedia } from "@/types/models/settings";

export interface Auth {
    user: User;
    permissions: string[];
}

export interface BreadcrumbItem {
    title: string;
    href: string;
}

export interface NavGroup {
    title: string;
    items: NavItem[];
}

export interface NavItem {
    title: string;
    href: string;
    icon?: LucideIcon | null;
    isActive?: boolean;
    permission?: string;
}

export interface NavGroup {
    title: string;
    icon?: LucideIcon | null;
    items: NavItem[];
    permission?: string;
}

export interface AppSettings {
    web_name: Record<string, string>;
    web_title: Record<string, string>;
    web_description: Record<string, string>;
    logo?: {
        url: string;
        thumb_url: string;
        name: string;
    } | null;
    social_media: SocialMedia[];
    timezone: string;
    /** CSS variables of the theme from Settings > Theme ("" = built-in theme). */
    theme_css: string;
}

export interface SharedData {
    name: string;
    /** Only on the login and confirm-password pages. */
    quote?: { message: string; author: string };
    auth: Auth;
    /** Only present on the first (non-Inertia) page load, for SSR. */
    ziggy: (Config & { location: string }) | null;
    sidebarOpen: boolean;
    [key: string]: unknown;
    lang: Lang;
    flash: {
        success?: string;
        error?: string;
        warning?: string;
        info?: string;
    };
    settings: AppSettings;
}

export interface User {
    id: number;
    name: string;
    email: string;
    avatar?: string;
    status: "active" | "inactive";
    created_at: string;
    updated_at: string;
    [key: string]: unknown; // This allows for additional properties...
}

export interface Filters {
    search?: string;
    date_from?: string;
    date_to?: string;
    per_page?: number;
    sort?: string;
    direction?: "asc" | "desc";
}

// Translation interfaces removed - now using i18next
