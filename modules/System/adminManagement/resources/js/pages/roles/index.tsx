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
import type { Role } from "@/types/models/role";
import { useState } from "react";
import { useCan } from "@/hooks/useCan";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DateRangeFilter } from "@/components/admin/DateRangeFilter";
import { useIndexFilters } from "@/hooks/useIndexFilters";
import { useSystemTranslation } from "@/hooks/use-translation";

interface IndexProps {
    roles: Paginated<Role>;
    filters: Filters;
}

export default function Index({ roles, filters }: IndexProps) {
    const {
        editOpen,
        deleteOpen,
        selectedItem: selectedItem,
        deletingItem: deletingItem,
        openEdit,
        openDelete,
        closeEdit,
        closeDelete,
    } = UseCrudModal<Role>();

    const [createOpen, setCreateOpen] = useState(false);

    const canUpdate = useCan("update-role");
    const canDelete = useCan("delete-role");
    const canCreate = useCan("create-role");
    const canAssign = useCan("assign-permission");

    const { props } = usePage<SharedData>();
    const lang = props.lang ?? "en";
    const { t } = useSystemTranslation();

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t("roles.roles"),
            href: route("system.roles.index"),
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
        routeName: route("system.roles.index"),
        dataKey: "roles",
    });

    const handleDelete = () => {
        if (deletingItem) {
            router.delete(route("system.roles.destroy", deletingItem.id), {
                preserveScroll: true,
                onSuccess: () => {
                    closeDelete();
                },
            });
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={breadcrumbs[0].title} />

            <div className="flex h-full flex-1 flex-col gap-4 rounded-xl p-4">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-bold tracking-tight">
                        {t("roles.roles")}
                    </h1>
                    {canCreate && (
                        <Button onClick={() => setCreateOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t("roles.add_role")}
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
                            role={selectedItem}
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

                <ResourceTable<Role>
                    data={roles.data}
                    meta={roles.meta}
                    columns={columns(
                        openEdit,
                        openDelete,
                        canUpdate,
                        canDelete,
                        canAssign,
                        lang,
                        t,
                    )}
                    onPageChange={handlePageChange}
                    onPerPageChange={handlePerPageChange}
                    onSearch={(text) => setSearch(text)}
                    filterPlaceholder={t("roles.filter_role")}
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
