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
import { Trash2 } from "lucide-react";
import React from "react";
import { TFunction } from "i18next";

interface ConfirmDeleteDialogProps {
    open: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    itemName: string;
    t: TFunction;
}

export function ConfirmDeleteDialog({
    open,
    onConfirm,
    onCancel,
    itemName,
    t,
}: ConfirmDeleteDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onCancel}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-red-600 flex items-center gap-2">
                        <Trash2 className="w-5 h-5" />
                        {t("common.confirm_deletion")}
                    </DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>

                <p>
                    {t("common.are_you_sure_delete")}{" "}
                    <strong>{itemName}</strong>?{" "}
                    {t("common.action_cannot_be_undone")}
                </p>

                <DialogFooter className="pt-4">
                    <Button variant="outline" onClick={onCancel}>
                        {t("common.cancel")}
                    </Button>
                    <Button variant="destructive" onClick={onConfirm}>
                        {t("common.delete")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
