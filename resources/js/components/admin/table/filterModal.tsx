import {
    Dialog,
    DialogContent,
    DialogTrigger,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Filter } from "lucide-react";
import { ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";

type FilterModalProps = {
    title?: string;
    children: ReactNode;
    description?: string;
    open?: boolean;
    setOpen?: (value: boolean) => void;
};

export function FilterModal({
    children,
    title = "Filters",
    description,
    open,
    setOpen,
}: FilterModalProps) {
    const [internalOpen, setInternalOpen] = useState(false);
    const isControlled =
        typeof open === "boolean" && typeof setOpen === "function";

    const modalOpen = isControlled ? open : internalOpen;
    const setModalOpen = isControlled ? setOpen : setInternalOpen;

    return (
        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Filter className="mr-2 h-4 w-4" />
                    {title}
                </Button>
            </DialogTrigger>

            <DialogContent className="sm:max-w-lg space-y-4">
                <DialogTitle>{title}</DialogTitle>
                {description && (
                    <DialogDescription>{description}</DialogDescription>
                )}
                {children}
            </DialogContent>
        </Dialog>
    );
}
