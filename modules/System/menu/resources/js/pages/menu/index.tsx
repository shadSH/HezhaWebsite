import AppLayout from "@/layouts/app-layout";
import { Head, router, usePage } from "@inertiajs/react";
import type { BreadcrumbItem, SharedData, Filters } from "@/types";
import { route } from "ziggy-js";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { UseCrudModal } from "@/hooks/useCrudModal";
import type { Paginated } from "@/types/paginated";
import { columns } from "./columns";
import { Button } from "@/components/ui/button";
import ResourceTable from "@/components/admin/table/resourceTable";
import { useCan } from "@/hooks/useCan";
import { useState } from "react";
import { Plus } from "lucide-react";
import type { Menu, MenuLocationOption } from "@/types/models/menu";
import { useIndexFilters } from "@/hooks/useIndexFilters";
import { useSystemTranslation } from "@/hooks/use-translation";
import { MenuFormDialog } from "../../components/MenuFormDialog";
import { DateRangeFilter } from "@/components/admin/DateRangeFilter";

interface IndexProps {
    menus: Paginated<Menu>;
    filters: Filters;
    locations: MenuLocationOption[];
}
export default function Index({ menus, filters, locations }: IndexProps) {
    const {
        editOpen,
        deleteOpen,
        selectedItem: selectedItem,
        deletingItem: deletingItem,
        openEdit,
        openDelete,
        closeEdit,
        closeDelete,
    } = UseCrudModal<Menu>();

    const canUpdate = useCan("update-menu");
    const canDelete = useCan("delete-menu");
    const canCreate = useCan("create-menu");

    const { props } = usePage<SharedData>();
    const lang = props.lang ?? "en";
    const { t } = useSystemTranslation();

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
        routeName: route("system.menus.index"),
        dataKey: "menus",
    });

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t("menus.menus"),
            href: route("system.menus.index"),
        },
    ];

    const handleDelete = () => {
        if (deletingItem) {
            router.delete(route("system.menus.destroy", deletingItem.id), {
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
                        {t("menus.menus")}
                    </h1>

                    {canCreate && (
                        <Button onClick={() => setCreateOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t("menus.add_menu")}
                        </Button>
                    )}

                    {canCreate && (
                        <MenuFormDialog
                            open={createOpen}
                            onOpenChange={setCreateOpen}
                            locations={locations}
                            t={t}
                        />
                    )}

                    {selectedItem && (
                        <MenuFormDialog
                            open={editOpen}
                            onOpenChange={(open) => !open && closeEdit()}
                            menu={selectedItem}
                            locations={locations}
                            t={t}
                        />
                    )}

                    {deletingItem && (
                        <ConfirmDeleteDialog
                            open={deleteOpen}
                            onCancel={closeDelete}
                            onConfirm={handleDelete}
                            itemName={deletingItem.name[lang] || deletingItem.name.en}
                            t={t}
                        />
                    )}
                </div>

                <ResourceTable<Menu>
                    data={menus.data}
                    meta={menus.meta}
                    columns={columns(
                        openEdit,
                        openDelete,
                        canUpdate,
                        canDelete,
                        lang,
                        t,
                        locations,
                    )}
                    onPageChange={handlePageChange}
                    onPerPageChange={handlePerPageChange}
                    onSearch={(text) => setSearch(text)}
                    filterPlaceholder={t("menus.search_placeholder", "Search menus...")}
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
