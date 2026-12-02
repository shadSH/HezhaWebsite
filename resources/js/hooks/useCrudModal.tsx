"use client";

import { useState } from "react";

export function UseCrudModal<T>() {
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<T | null>(null);
    const [deletingItem, setDeletingItem] = useState<T | null>(null);

    const openEdit = (item: T) => {
        setSelectedItem(item);
        setEditOpen(true);
    };

    const openDelete = (item: T) => {
        setDeletingItem(item);
        setDeleteOpen(true);
    };

    const closeEdit = () => {
        setEditOpen(false);
        setSelectedItem(null);
    };

    const closeDelete = () => {
        setDeleteOpen(false);
        setDeletingItem(null);
    };

    return {
        editOpen,
        deleteOpen,
        selectedItem,
        deletingItem,
        openEdit,
        openDelete,
        closeEdit,
        closeDelete,
    };
}
