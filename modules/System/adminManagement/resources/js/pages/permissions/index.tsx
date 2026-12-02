import AppLayout from "@/layouts/app-layout";
import { Head, router, usePage } from "@inertiajs/react";
import type { BreadcrumbItem, SharedData, Filters } from "@/types";
import { route } from "ziggy-js";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { UseCrudModal } from "@/hooks/useCrudModal";
import type { Paginated } from "@/types/paginated";
import { columns } from "./columns";
import { Create } from "./create";
import Update from "./update";
import ResourceTable from "@/components/admin/table/resourceTable";
import type { Permission } from "@/types/models/permission";
import { useState } from "react";
import { useCan } from "@/hooks/useCan";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DateRangeFilter } from "@/components/admin/DateRangeFilter";
import { useIndexFilters } from "@/hooks/useIndexFilters";
import { useSystemTranslation } from "@/hooks/use-translation";

interface IndexProps {
    permissions: Paginated<Permission>;
    filters: Filters;
}

export default function Index({ permissions, filters }: IndexProps) {
    const {
        editOpen,
        deleteOpen,
        selectedItem: selectedItem,
        deletingItem: deletingItem,
        openEdit,
        openDelete,
        closeEdit,
        closeDelete,
    } = UseCrudModal<Permission>();

    const [createOpen, setCreateOpen] = useState(false);

    const canUpdate = useCan("update-permission");
    const canDelete = useCan("delete-permission");
    const canCreate = useCan("create-permission");

    const { props } = usePage<SharedData>();
    const lang = props.lang ?? "en";
    const { t } = useSystemTranslation();

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t("permissions.permissions"),
            href: route("system.permissions.index"),
        },
    ];

    const {
        search,
        dateFrom,
        dateTo,
        perPage,
        setSearch,
        handlePageChange,
        handlePerPageChange,
        handleDateRangeChange,
        handleDateRangeClear,
        sort,
        direction,
        handleSortChange,
    } = useIndexFilters({
        filters,
        routeName: route("system.permissions.index"),
        dataKey: "permissions",
    });

    const handleDelete = () => {
        if (deletingItem) {
            router.delete(
                route("system.permissions.destroy", deletingItem.id),
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        closeDelete();
                    },
                },
            );
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={breadcrumbs[0].title} />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold tracking-tight">
                        {t("permissions.permissions")}
                    </h1>

                    {canCreate && (
                        <Button onClick={() => setCreateOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t("permissions.add_permission")}
                        </Button>
                    )}

                    {canCreate && (
                        <Create
                            open={createOpen}
                            setOpen={setCreateOpen}
                            t={t}
                        />
                    )}

                    {selectedItem && (
                        <Update
                            open={editOpen}
                            onClose={closeEdit}
                            permission={selectedItem}
                            t={t}
                        />
                    )}

                    {deletingItem && (
                        <ConfirmDeleteDialog
                            open={deleteOpen}
                            onCancel={closeDelete}
                            onConfirm={handleDelete}
                            itemName={deletingItem.name}
                            t={t}
                        />
                    )}
                </div>

                <ResourceTable<Permission>
                    data={permissions.data}
                    meta={permissions.meta}
                    columns={columns(
                        openEdit,
                        openDelete,
                        canUpdate,
                        canDelete,
                        lang,
                        t,
                    )}
                    onPageChange={handlePageChange}
                    onPerPageChange={handlePerPageChange}
                    onSearch={(text) => setSearch(text)}
                    filterPlaceholder={t("permissions.filter_permission")}
                    filterInitialValue={search}
                    perPage={perPage}
                    sort={sort}
                    direction={direction}
                    onSortChange={handleSortChange}
                    dateRangeSlot={
                        <DateRangeFilter
                            dateFrom={dateFrom}
                            dateTo={dateTo}
                            onDateRangeChange={handleDateRangeChange}
                            onClear={handleDateRangeClear}
                        />
                    }
                />
            </div>
        </AppLayout>
    );
}
