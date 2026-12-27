import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "../lib/cn.js";
export const Select = SelectPrimitive.Root;
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;
export const SelectTrigger = ({
  className,
  children,
  ...props
}: SelectPrimitive.SelectTriggerProps) => (
  <SelectPrimitive.Trigger
    {...props}
    className={cn("ny-shadcn-select-trigger", className)}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <ChevronDown aria-hidden="true" />
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
);
export const SelectContent = ({
  className,
  children,
  ...props
}: SelectPrimitive.SelectContentProps) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      {...props}
      className={cn("ny-shadcn-select-content", className)}
    >
      {children}
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
);
export const SelectLabel = ({
  className,
  ...props
}: SelectPrimitive.SelectLabelProps) => (
  <SelectPrimitive.Label
    {...props}
    className={cn("ny-shadcn-select-label", className)}
  />
);
export const SelectItem = ({
  className,
  children,
  ...props
}: SelectPrimitive.SelectItemProps) => (
  <SelectPrimitive.Item
    {...props}
    className={cn("ny-shadcn-select-item", className)}
  >
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    <SelectPrimitive.ItemIndicator>
      <Check aria-hidden="true" />
    </SelectPrimitive.ItemIndicator>
  </SelectPrimitive.Item>
);
export const SelectSeparator = ({
  className,
  ...props
}: SelectPrimitive.SelectSeparatorProps) => (
  <SelectPrimitive.Separator
    {...props}
    className={cn("ny-shadcn-select-separator", className)}
  />
);
export const SelectScrollUpButton = ({
  className,
  ...props
}: SelectPrimitive.SelectScrollUpButtonProps) => (
  <SelectPrimitive.ScrollUpButton
    {...props}
    className={cn("ny-shadcn-select-scroll-button", className)}
  >
    <ChevronUp aria-hidden="true" />
  </SelectPrimitive.ScrollUpButton>
);
export const SelectScrollDownButton = ({
  className,
  ...props
}: SelectPrimitive.SelectScrollDownButtonProps) => (
  <SelectPrimitive.ScrollDownButton
    {...props}
    className={cn("ny-shadcn-select-scroll-button", className)}
  >
    <ChevronDown aria-hidden="true" />
  </SelectPrimitive.ScrollDownButton>
);
