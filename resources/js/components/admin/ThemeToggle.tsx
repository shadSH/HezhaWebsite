import { useAppearance } from "@/hooks/use-appearance";
import { cn } from "@/lib/utils";
import { Moon, Sun } from "lucide-react";
import { HTMLAttributes } from "react";

export default function ThemeToggle({
    className = "",
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const toggle = () => {
        const next = appearance === "dark" ? "light" : "dark";
        updateAppearance(next);
    };

    const Icon = appearance === "dark" ? Sun : Moon;

    return (
        <button
            onClick={toggle}
            title={`Switch to ${appearance === "dark" ? "light" : "dark"} mode`}
            className={cn(
                "rounded-md border p-2 transition-colors hover:bg-muted ",
                className,
            )}
        >
            <Icon className="h-4 w-4" />
        </button>
    );
}
