import { type ReactNode } from "react";
import { useThemeStyle } from "@/hooks/useThemeStyle";

interface WebsiteLayoutProps {
    children: ReactNode;
}

export default function WebsiteLayout({ children }: WebsiteLayoutProps) {
    useThemeStyle();

    return (
        <div className="min-h-screen bg-background text-foreground">
            <main>{children}</main>
        </div>
    );
}
