import { Command as CommandPrimitive } from "cmdk";
import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { cn } from "../lib/cn.js";
export const Command = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof CommandPrimitive>
>(function Command({ className, ...props }, ref) {
  return (
    <CommandPrimitive
      ref={ref}
      {...props}
      className={cn("ny-shadcn-command", className)}
    />
  );
});
export const CommandInput = forwardRef<
  HTMLInputElement,
  ComponentPropsWithoutRef<typeof CommandPrimitive.Input>
>(function CommandInput({ className, ...props }, ref) {
  return (
    <CommandPrimitive.Input
      ref={ref}
      {...props}
      className={cn("ny-shadcn-command-input", className)}
    />
  );
});
export const CommandList = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof CommandPrimitive.List>
>(function CommandList({ className, ...props }, ref) {
  return (
    <CommandPrimitive.List
      ref={ref}
      {...props}
      className={cn("ny-shadcn-command-list", className)}
    />
  );
});
export const CommandEmpty = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>
>(function CommandEmpty({ className, ...props }, ref) {
  return (
    <CommandPrimitive.Empty
      ref={ref}
      {...props}
      className={cn("ny-shadcn-command-empty", className)}
    />
  );
});
export const CommandGroup = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof CommandPrimitive.Group>
>(function CommandGroup({ className, ...props }, ref) {
  return (
    <CommandPrimitive.Group
      ref={ref}
      {...props}
      className={cn("ny-shadcn-command-group", className)}
    />
  );
});
export const CommandItem = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof CommandPrimitive.Item>
>(function CommandItem({ className, ...props }, ref) {
  return (
    <CommandPrimitive.Item
      ref={ref}
      {...props}
      className={cn("ny-shadcn-command-item", className)}
    />
  );
});
export const CommandSeparator = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>
>(function CommandSeparator({ className, ...props }, ref) {
  return (
    <CommandPrimitive.Separator
      ref={ref}
      {...props}
      className={cn("ny-shadcn-command-separator", className)}
    />
  );
});
