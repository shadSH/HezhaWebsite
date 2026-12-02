import { useEffect, useId, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

type SelectSearchItem<T = string | number> = {
    label: string;
    value: T;
};

type SelectSearchProps<T = string | number> = {
    items: SelectSearchItem<T>[];
    label?: string;
    name?: string;
    value?: T;
    defaultValue?: T;
    placeholder?: string;
    onChange?: (value: T) => void;
};

export default function SelectSearch<T = string | number>({
    items,
    label = "Select option",
    name,
    value,
    defaultValue,
    placeholder = "Select...",
    onChange,
}: SelectSearchProps<T>) {
    const id = useId();
    const [open, setOpen] = useState(false);
    const [internalValue, setInternalValue] = useState<T | undefined>(
        value ?? defaultValue,
    );

    // Keep internal value in sync with `value` prop if passed
    useEffect(() => {
        if (value !== undefined) {
            setInternalValue(value);
        }
    }, [value]);

    const selectedLabel = items.find(
        (item) => item.value === internalValue,
    )?.label;

    const handleSelect = (selectedLabel: string) => {
        const matched = items.find((item) => item.label === selectedLabel);
        const newValue = matched?.value ?? ("" as T);

        if (value === undefined) {
            setInternalValue(newValue); // only update if not controlled
        }

        setOpen(false);
        onChange?.(newValue);
    };

    return (
        <div className="space-y-1.5">
            {label && <Label htmlFor={id}>{label}</Label>}

            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        id={id}
                        variant="outline"
                        role="combobox"
                        aria-expanded={open}
                        className="w-full justify-between px-3 font-normal"
                    >
                        <span
                            className={cn(
                                "truncate",
                                !internalValue && "text-muted-foreground",
                            )}
                        >
                            {selectedLabel || placeholder}
                        </span>
                        <ChevronDownIcon
                            size={16}
                            className="text-muted-foreground/80 shrink-0"
                        />
                    </Button>
                </PopoverTrigger>

                <PopoverContent
                    className="min-w-[300px] w-full max-w-[500px] p-0"
                    align="start"
                >
                    <Command>
                        <CommandInput
                            placeholder={`Search ${label?.toLowerCase()}...`}
                        />
                        <CommandList>
                            <CommandEmpty>No results found.</CommandEmpty>
                            <CommandGroup>
                                {items.map((item) => (
                                    <CommandItem
                                        key={String(item.value)}
                                        value={String(item.label)}
                                        onSelect={handleSelect}
                                    >
                                        {item.label}
                                        {internalValue === item.value && (
                                            <CheckIcon
                                                size={16}
                                                className="ml-auto"
                                            />
                                        )}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>

            {/* ✅ Automatically adds hidden input for traditional form submission */}
            {name && internalValue !== undefined && (
                <input
                    type="hidden"
                    name={name}
                    value={String(internalValue)}
                />
            )}
        </div>
    );
}
