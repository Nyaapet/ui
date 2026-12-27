import { useMemo, useState, type ReactNode } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../primitives/popover.js";
import { ShadcnButton } from "../primitives/shadcn-button.js";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command.js";
import { cn } from "../lib/cn.js";
export type ComboboxOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};
export function Combobox({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select...",
  searchPlaceholder = "Search...",
  emptyText = "No results found.",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled,
  className,
}: {
  options: readonly ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: ReactNode;
  searchPlaceholder?: string;
  emptyText?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  className?: string;
}) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? "");
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const selectedValue = value ?? internalValue;
  const open = openProp ?? internalOpen;
  const selected = useMemo(
    () => options.find((item) => item.value === selectedValue),
    [options, selectedValue],
  );
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const select = (next: string) => {
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
    setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <ShadcnButton
          variant="outline"
          disabled={disabled}
          className={cn("ny-shadcn-combobox-trigger", className)}
          aria-expanded={open}
          role="combobox"
        >
          {selected?.label ?? placeholder}
          <ChevronsUpDown aria-hidden="true" />
        </ShadcnButton>
      </PopoverTrigger>
      <PopoverContent className="ny-shadcn-combobox-content">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyText}</CommandEmpty>
            {options.map((item) => (
              <CommandItem
                key={item.value}
                value={item.value}
                disabled={item.disabled}
                onSelect={() => select(item.value)}
              >
                {item.label}
                <Check
                  aria-hidden="true"
                  className={cn(
                    "ny-shadcn-combobox-check",
                    selectedValue === item.value && "is-selected",
                  )}
                />
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
