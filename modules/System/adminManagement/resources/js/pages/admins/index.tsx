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
import type { Admin } from "@/types/models/admin";
import { Role } from "@/types/models/role";
import { useCan } from "@/hooks/useCan";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { DateRangeFilter } from "@/components/admin/DateRangeFilter";
import { useIndexFilters } from "@/hooks/useIndexFilters";
import { useSystemTranslation } from "@/hooks/use-translation";

interface IndexProps {
    admins: Paginated<Admin>;
    roles: { data: Role[] };
    filters: Filters;
}

export default function Index({ admins, roles, filters }: IndexProps) {
    const {
        editOpen,
        deleteOpen,
        selectedItem: selectedItem,
        deletingItem: deletingItem,
        openEdit,
        openDelete,
        closeEdit,
        closeDelete,
    } = UseCrudModal<Admin>();

    const canUpdate = useCan("update-admin");
    const canDelete = useCan("delete-admin");
    const canCreate = useCan("create-admin");

    const { props } = usePage<SharedData>();
    const lang = props.lang ?? "en";
    const { t } = useSystemTranslation();
    // Using system translations for all common elements

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t("admins.admins"),
            href: route("system.admins.index"),
        },
    ];

    const [createOpen, setCreateOpen] = useState(false);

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
        routeName: route("system.admins.index"),
        dataKey: "admins",
    });

    const handleDelete = () => {
        if (deletingItem) {
            router.delete(route("system.admins.destroy", deletingItem.id), {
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
                        {t("admins.admins")}
                    </h1>

                    {canCreate && (
                        <Button onClick={() => setCreateOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t("admins.add_admin")}
                        </Button>
                    )}

                    {canCreate && (
                        <Create
                            open={createOpen}
                            setOpen={setCreateOpen}
                            t={t}
                            roles={roles}
                        />
                    )}

                    {selectedItem && (
                        <Update
                            open={editOpen}
                            onClose={closeEdit}
                            admin={selectedItem}
                            t={t}
                            roles={roles}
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

                <ResourceTable<Admin>
                    data={admins.data}
                    meta={admins.meta}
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
                    filterPlaceholder={t("admins.filter_admin")}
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
