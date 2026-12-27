import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check, ChevronRight, Circle } from "lucide-react";
import { cn } from "../lib/cn.js";
export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuGroup = DropdownMenuPrimitive.Group;
export const DropdownMenuPortal = DropdownMenuPrimitive.Portal;
export const DropdownMenuSub = DropdownMenuPrimitive.Sub;
export const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;
export const DropdownMenuSubTrigger = ({
  className,
  inset,
  children,
  ...props
}: DropdownMenuPrimitive.DropdownMenuSubTriggerProps & { inset?: boolean }) => (
  <DropdownMenuPrimitive.SubTrigger
    {...props}
    className={cn("ny-shadcn-dropdown-item", inset && "is-inset", className)}
  >
    {children}
    <ChevronRight aria-hidden="true" className="ny-shadcn-dropdown-sub-icon" />
  </DropdownMenuPrimitive.SubTrigger>
);
export const DropdownMenuSubContent = ({
  className,
  ...props
}: DropdownMenuPrimitive.DropdownMenuSubContentProps) => (
  <DropdownMenuPrimitive.SubContent
    {...props}
    className={cn("ny-shadcn-dropdown-content", className)}
  />
);
export const DropdownMenuContent = ({
  className,
  ...props
}: DropdownMenuPrimitive.DropdownMenuContentProps) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      {...props}
      className={cn("ny-shadcn-dropdown-content", className)}
    />
  </DropdownMenuPrimitive.Portal>
);
export const DropdownMenuItem = ({
  className,
  inset,
  ...props
}: DropdownMenuPrimitive.DropdownMenuItemProps & { inset?: boolean }) => (
  <DropdownMenuPrimitive.Item
    {...props}
    className={cn("ny-shadcn-dropdown-item", inset && "is-inset", className)}
  />
);
export const DropdownMenuCheckboxItem = ({
  className,
  children,
  checked,
  ...props
}: DropdownMenuPrimitive.DropdownMenuCheckboxItemProps) => (
  <DropdownMenuPrimitive.CheckboxItem
    {...props}
    checked={checked}
    className={cn("ny-shadcn-dropdown-item", className)}
  >
    <span className="ny-shadcn-dropdown-indicator">
      <Check aria-hidden="true" />
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
);
export const DropdownMenuRadioItem = ({
  className,
  children,
  ...props
}: DropdownMenuPrimitive.DropdownMenuRadioItemProps) => (
  <DropdownMenuPrimitive.RadioItem
    {...props}
    className={cn("ny-shadcn-dropdown-item", className)}
  >
    <span className="ny-shadcn-dropdown-indicator">
      <Circle aria-hidden="true" />
    </span>
    {children}
  </DropdownMenuPrimitive.RadioItem>
);
export const DropdownMenuLabel = ({
  className,
  inset,
  ...props
}: DropdownMenuPrimitive.DropdownMenuLabelProps & { inset?: boolean }) => (
  <DropdownMenuPrimitive.Label
    {...props}
    className={cn("ny-shadcn-dropdown-label", inset && "is-inset", className)}
  />
);
export const DropdownMenuSeparator = ({
  className,
  ...props
}: DropdownMenuPrimitive.DropdownMenuSeparatorProps) => (
  <DropdownMenuPrimitive.Separator
    {...props}
    className={cn("ny-shadcn-dropdown-separator", className)}
  />
);
export const DropdownMenuShortcut = ({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"span">) => (
  <span {...props} className={cn("ny-shadcn-dropdown-shortcut", className)} />
);
export const DropdownMenuArrow = DropdownMenuPrimitive.Arrow;
