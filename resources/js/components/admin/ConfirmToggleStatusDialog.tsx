"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Power, PowerOff } from "lucide-react";
import React from "react";

interface ConfirmToggleStatusDialogProps {
    open: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    itemName: string;
    currentStatus: string;
    t: Record<string, string>;
}

export function ConfirmToggleStatusDialog({
    open,
    onConfirm,
    onCancel,
    itemName,
    currentStatus,
    t,
}: ConfirmToggleStatusDialogProps) {
    const isActive = currentStatus === "active";
    const newStatus = isActive ? "inactive" : "active";
    const Icon = isActive ? PowerOff : Power;
    const iconColor = isActive ? "text-orange-600" : "text-green-600";

    return (
        <Dialog open={open} onOpenChange={onCancel}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle
                        className={`flex items-center gap-2 ${iconColor}`}
                    >
                        <Icon className="w-5 h-5" />
                        {isActive
                            ? t.confirm_deactivation
                            : t.confirm_activation}
                    </DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>

                <p>
                    {isActive
                        ? t.are_you_sure_deactivate
                        : t.are_you_sure_activate}{" "}
                    <strong>{itemName}</strong>?
                </p>

                <DialogFooter className="pt-4">
                    <Button variant="outline" onClick={onCancel}>
                        {t.cancel}
                    </Button>
                    <Button
                        variant={isActive ? "outline" : "default"}
                        onClick={onConfirm}
                    >
                        {isActive ? t.deactivate : t.activate}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
