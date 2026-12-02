import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar, X, ChevronDown, CalendarIcon } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";

import { cn } from "@/lib/utils";

function formatDisplayDate(date: Date | undefined) {
    if (!date) {
        return "";
    }

    return date.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    });
}

function isValidDate(date: Date | undefined) {
    if (!date) {
        return false;
    }
    return !isNaN(date.getTime());
}

interface DateRangeFilterProps {
    dateFrom?: string;
    dateTo?: string;
    onDateRangeChange: (dateFrom: string, dateTo: string) => void;
    onClear: () => void;
}

export function DateRangeFilter({
    dateFrom,
    dateTo,
    onDateRangeChange,
    onClear,
}: DateRangeFilterProps) {
    const [open, setOpen] = useState(false);
    const [range, setRange] = useState(() => {
        if (dateFrom && dateTo) {
            const today = new Date();
            const fromDate = new Date(dateFrom);
            const toDate = new Date(dateTo);

            if (
                fromDate.toDateString() === today.toDateString() &&
                toDate.toDateString() === today.toDateString()
            ) {
                return "today";
            }

            const last7 = new Date(today);
            last7.setDate(today.getDate() - 7);
            if (
                fromDate.toDateString() === last7.toDateString() &&
                toDate.toDateString() === today.toDateString()
            ) {
                return "last7";
            }

            const last30 = new Date(today);
            last30.setDate(today.getDate() - 30);
            if (
                fromDate.toDateString() === last30.toDateString() &&
                toDate.toDateString() === today.toDateString()
            ) {
                return "last30";
            }

            return "custom";
        }
        return "";
    });

    // Calendar state for custom date inputs
    const [fromDate, setFromDate] = useState<Date | undefined>(
        dateFrom ? new Date(dateFrom) : undefined,
    );
    const [toDate, setToDate] = useState<Date | undefined>(
        dateTo ? new Date(dateTo) : undefined,
    );
    const [fromMonth, setFromMonth] = useState<Date | undefined>(fromDate);
    const [toMonth, setToMonth] = useState<Date | undefined>(toDate);
    const [fromValue, setFromValue] = useState(formatDisplayDate(fromDate));
    const [toValue, setToValue] = useState(formatDisplayDate(toDate));
    const [fromOpen, setFromOpen] = useState(false);
    const [toOpen, setToOpen] = useState(false);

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
            from = dateFrom || "";
            to = dateTo || "";
        }

        setRange(rangeValue);
        onDateRangeChange(from, to);
    };

    const handleClear = () => {
        setRange("");
        setFromDate(undefined);
        setToDate(undefined);
        setFromValue("");
        setToValue("");
        setFromMonth(undefined);
        setToMonth(undefined);
        onClear();
        setOpen(false);
    };

    const handleCustomDateChange = (field: "from" | "to", value: string) => {
        const newFrom = field === "from" ? value : dateFrom || "";
        const newTo = field === "to" ? value : dateTo || "";
        onDateRangeChange(newFrom, newTo);
    };

    const handleFromDateChange = (date: Date | undefined) => {
        setFromDate(date);
        setFromValue(formatDisplayDate(date));
        setFromOpen(false);

        const fromStr = date ? date.toISOString().split("T")[0] : "";
        const toStr = toDate ? toDate.toISOString().split("T")[0] : "";
        onDateRangeChange(fromStr, toStr);
    };

    const handleToDateChange = (date: Date | undefined) => {
        setToDate(date);
        setToValue(formatDisplayDate(date));
        setToOpen(false);

        const fromStr = fromDate ? fromDate.toISOString().split("T")[0] : "";
        const toStr = date ? date.toISOString().split("T")[0] : "";
        onDateRangeChange(fromStr, toStr);
    };

    const hasActiveFilter = dateFrom || dateTo;

    const getButtonText = () => {
        if (!hasActiveFilter) return "Date Range";

        if (dateFrom && dateTo) {
            const fromDate = new Date(dateFrom);
            const toDate = new Date(dateTo);
            if (fromDate.toDateString() === toDate.toDateString()) {
                return formatDisplayDate(fromDate);
            }
            return `${formatDisplayDate(fromDate)} - ${formatDisplayDate(toDate)}`;
        }

        return "Date Range";
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        "justify-start text-left font-normal",
                        !hasActiveFilter && "text-muted-foreground",
                    )}
                >
                    <Calendar className="mr-2 h-4 w-4" />
                    {getButtonText()}
                    <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-80 p-0 animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2"
                align="start"
            >
                <div className="p-4 space-y-4">
                    <div className="space-y-3">
                        <Label className="text-sm font-medium">
                            Quick Presets
                        </Label>
                        <div className="grid grid-cols-2 gap-2">
                            <Button
                                variant={
                                    range === "today" ? "default" : "outline"
                                }
                                size="sm"
                                onClick={() => handleRangeChange("today")}
                                className="text-xs justify-center"
                            >
                                Today
                            </Button>
                            <Button
                                variant={
                                    range === "last7" ? "default" : "outline"
                                }
                                size="sm"
                                onClick={() => handleRangeChange("last7")}
                                className="text-xs justify-center"
                            >
                                Last 7 Days
                            </Button>
                            <Button
                                variant={
                                    range === "last30" ? "default" : "outline"
                                }
                                size="sm"
                                onClick={() => handleRangeChange("last30")}
                                className="text-xs justify-center"
                            >
                                Last 30 Days
                            </Button>
                            <Button
                                variant={
                                    range === "custom" ? "default" : "outline"
                                }
                                size="sm"
                                onClick={() => handleRangeChange("custom")}
                                className="text-xs justify-center"
                            >
                                Custom
                            </Button>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="border-t border-border" />

                    {/* Custom Range Section - Always show to maintain consistent height */}
                    <div
                        className={cn(
                            "space-y-3 transition-all duration-200 ease-in-out",
                            range === "custom"
                                ? "opacity-100 transform translate-y-0"
                                : "opacity-50 transform translate-y-1 pointer-events-none",
                        )}
                    >
                        <Label className="text-sm font-medium">
                            Custom Range
                        </Label>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">
                                    From
                                </Label>
                                <div className="relative">
                                    <Input
                                        value={fromValue}
                                        placeholder="Select date"
                                        className="text-xs h-8 bg-background pr-8"
                                        onChange={(e) => {
                                            const date = new Date(
                                                e.target.value,
                                            );
                                            setFromValue(e.target.value);
                                            if (isValidDate(date)) {
                                                setFromDate(date);
                                                setFromMonth(date);
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "ArrowDown") {
                                                e.preventDefault();
                                                setFromOpen(true);
                                            }
                                        }}
                                        disabled={range !== "custom"}
                                    />
                                    <Popover
                                        open={fromOpen}
                                        onOpenChange={setFromOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="absolute top-1/2 right-1 size-6 -translate-y-1/2 h-6 w-6 p-0"
                                                disabled={range !== "custom"}
                                            >
                                                <CalendarIcon className="size-3" />
                                                <span className="sr-only">
                                                    Select date
                                                </span>
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            className="w-auto overflow-hidden p-0"
                                            align="end"
                                            alignOffset={-8}
                                            sideOffset={10}
                                        >
                                            <CalendarComponent
                                                mode="single"
                                                selected={fromDate}
                                                captionLayout="dropdown"
                                                month={fromMonth}
                                                onMonthChange={setFromMonth}
                                                onSelect={handleFromDateChange}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">
                                    To
                                </Label>
                                <div className="relative">
                                    <Input
                                        value={toValue}
                                        placeholder="Select date"
                                        className="text-xs h-8 bg-background pr-8"
                                        onChange={(e) => {
                                            const date = new Date(
                                                e.target.value,
                                            );
                                            setToValue(e.target.value);
                                            if (isValidDate(date)) {
                                                setToDate(date);
                                                setToMonth(date);
                                            }
                                        }}
                                        onKeyDown={(e) => {
                                            if (e.key === "ArrowDown") {
                                                e.preventDefault();
                                                setToOpen(true);
                                            }
                                        }}
                                        disabled={range !== "custom"}
                                    />
                                    <Popover
                                        open={toOpen}
                                        onOpenChange={setToOpen}
                                    >
                                        <PopoverTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                className="absolute top-1/2 right-1 size-6 -translate-y-1/2 h-6 w-6 p-0"
                                                disabled={range !== "custom"}
                                            >
                                                <CalendarIcon className="size-3" />
                                                <span className="sr-only">
                                                    Select date
                                                </span>
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent
                                            className="w-auto overflow-hidden p-0"
                                            align="end"
                                            alignOffset={-8}
                                            sideOffset={10}
                                        >
                                            <CalendarComponent
                                                mode="single"
                                                selected={toDate}
                                                captionLayout="dropdown"
                                                month={toMonth}
                                                onMonthChange={setToMonth}
                                                onSelect={handleToDateChange}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-between pt-3 border-t border-border">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleClear}
                            disabled={!hasActiveFilter}
                            className="text-xs"
                        >
                            Clear
                        </Button>
                        <Button
                            size="sm"
                            onClick={() => setOpen(false)}
                            className="text-xs"
                        >
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
