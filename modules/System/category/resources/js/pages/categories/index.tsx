import AppLayout from "@/layouts/app-layout";
import { Head, router, usePage } from "@inertiajs/react";
import type { BreadcrumbItem, SharedData, Filters } from "@/types";
import { route } from "ziggy-js";
import { ConfirmDeleteDialog } from "@/components/admin/ConfirmDeleteDialog";
import { UseCrudModal } from "@/hooks/useCrudModal";
import type { Paginated } from "@/types/paginated";
import { columns } from "./columns";
import { Button } from "@/components/ui/button";
import Update from "./update";
import { Create } from "./create";
import ResourceTable from "@/components/admin/table/resourceTable";
import { useCan } from "@/hooks/useCan";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Category } from "@/types/models/category";
import { DateRangeFilter } from "@/components/admin/DateRangeFilter";
import { useIndexFilters } from "@/hooks/useIndexFilters";
import { useSystemTranslation } from "@/hooks/use-translation";

interface IndexProps {
    categories: Paginated<Category>;
    filters: Filters;
}

export default function Index({
    categories,
    filters,
}: IndexProps) {
    const {
        editOpen,
        deleteOpen,
        selectedItem: selectedItem,
        deletingItem: deletingItem,
        openEdit,
        openDelete,
        closeEdit,
        closeDelete,
    } = UseCrudModal<Category>();

    const canUpdate = useCan("update-category");
    const canDelete = useCan("delete-category");
    const canCreate = useCan("create-category");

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
        routeName: route("system.categories.index"),
        dataKey: "categories",
    });

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: t("categories.categories"),
            href: route("system.categories.index"),
        },
    ];

    const handleDelete = () => {
        if (deletingItem) {
            router.delete(route("system.categories.destroy", deletingItem.id), {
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
                            {t("categories.categories")}
                        </h1>

                    {canCreate && (
                        <Button onClick={() => setCreateOpen(true)}>
                            <Plus className="mr-2 h-4 w-4" />
                            {t("categories.add_category")}
                        </Button>
                    )}

                    {canCreate && (
                        <Create
                            open={createOpen}
                            setOpen={setCreateOpen}
                            t={t}
                            categories={categories}
                        />
                    )}

                    {selectedItem && (
                        <Update
                            open={editOpen}
                            onClose={closeEdit}
                            category={selectedItem}
                            t={t}
                            categories={categories}
                        />
                    )}

                    {deletingItem && (
                        <ConfirmDeleteDialog
                            open={deleteOpen}
                            onCancel={closeDelete}
                            onConfirm={handleDelete}
                            itemName={deletingItem.name[lang]}
                            t={t}
                        />
                    )}
                </div>

                <ResourceTable<Category>
                    data={categories.data}
                    meta={categories.meta}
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
                        filterPlaceholder={t("categories.filter_category")}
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
