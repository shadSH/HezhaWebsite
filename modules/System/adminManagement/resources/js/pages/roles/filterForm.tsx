import { router, useForm } from "@inertiajs/react";
import { FilterModal } from "@/components/admin/table/filterModal";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { route } from "ziggy-js";
import { useState } from "react";

export function FilterForm() {
    const [open, setOpen] = useState(false);

    const { data, setData, get, reset } = useForm({
        name: "",
        status: "",
        range: "",
        dateFrom: "",
        dateTo: "",
    });

    const formatDate = (d: Date) => {
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, "0");
        const dd = String(d.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
    };

    const handleRangeChange = (rangeValue: string) => {
        const today = new Date();
        let from = "";
        let to = "";

        if (rangeValue === "today") {
            from = formatDate(today);
            to = formatDate(today);
        } else if (rangeValue === "last7") {
            const last7 = new Date(today);
            last7.setDate(today.getDate() - 7);
            from = formatDate(last7);
            to = formatDate(today);
        } else if (rangeValue === "last30") {
            const last30 = new Date(today);
            last30.setDate(today.getDate() - 30);
            from = formatDate(last30);
            to = formatDate(today);
        } else if (rangeValue === "custom") {
            from = "";
            to = "";
        }

        setData("range", rangeValue);
        setData("dateFrom", from);
        setData("dateTo", to);
    };

    const apply = () => {
        get(route("system.roles.index", data), {
            preserveScroll: true,
            preserveState: true,
            only: ["roles"],
            onSuccess: () => setOpen(false),
        });
    };

    const clear = () => {
        reset();
        router.visit(route("system.roles.index"), {
            only: ["roles"],
            replace: true,
        });
    };

    return (
        <FilterModal
            title="Filters"
            description="Filter roles by name, status, or date range."
            open={open}
            setOpen={setOpen}
        >
            {/* Name + Status */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col">
                    <Label htmlFor="filter-name">Name</Label>
                    <Input
                        id="filter-name"
                        placeholder="Enter name"
                        value={data.name}
                        onChange={(e) => setData("name", e.target.value)}
                    />
                </div>
                <div className="flex flex-col">
                    <Label htmlFor="filter-status">Status</Label>
                    <Input
                        id="filter-status"
                        placeholder="Enter status"
                        value={data.status}
                        onChange={(e) => setData("status", e.target.value)}
                    />
                </div>
            </div>

            {/* Date Range Tabs */}
            <div className="mt-4">
                <Label>Date Range</Label>
                <Tabs
                    value={data.range}
                    onValueChange={(val) => handleRangeChange(val)}
                    className="mt-2"
                >
                    <TabsList>
                        <TabsTrigger value="today">Today</TabsTrigger>
                        <TabsTrigger value="last7">Last 7 Days</TabsTrigger>
                        <TabsTrigger value="last30">Last 30 Days</TabsTrigger>
                        <TabsTrigger value="custom">Custom</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Only show date inputs when "Custom" is selected */}
            {data.range === "custom" && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col">
                        <Label htmlFor="filter-date-from">Date From</Label>
                        <Input
                            id="filter-date-from"
                            type="date"
                            value={data.dateFrom}
                            onChange={(e) =>
                                setData("dateFrom", e.target.value)
                            }
                        />
                    </div>
                    <div className="flex flex-col">
                        <Label htmlFor="filter-date-to">Date To</Label>
                        <Input
                            id="filter-date-to"
                            type="date"
                            value={data.dateTo}
                            onChange={(e) => setData("dateTo", e.target.value)}
                        />
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 flex justify-end gap-2">
                <Button
                    variant="ghost"
                    onClick={clear}
                    disabled={
                        !data.name &&
                        !data.status &&
                        !(
                            data.range === "custom" &&
                            data.dateFrom &&
                            data.dateTo
                        )
                    }
                >
                    Reset
                </Button>
                <Button onClick={apply}>Apply</Button>
            </div>
        </FilterModal>
    );
}
