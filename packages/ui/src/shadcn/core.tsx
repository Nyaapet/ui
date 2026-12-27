import * as AccordionPrimitive from "@radix-ui/react-accordion";
import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import * as LabelPrimitive from "@radix-ui/react-label";
import * as ScrollAreaPrimitive from "@radix-ui/react-scroll-area";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ComponentRef,
} from "react";
import { cn } from "../lib/cn.js";

export const Accordion = AccordionPrimitive.Root;
export const AccordionItem = forwardRef<
  ComponentRef<typeof AccordionPrimitive.Item>,
  ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(function AccordionItem({ className, ...props }, ref) {
  return (
    <AccordionPrimitive.Item
      ref={ref}
      className={cn("ny-shadcn-accordion-item", className)}
      {...props}
    />
  );
});
export const AccordionHeader = AccordionPrimitive.Header;
export const AccordionTrigger = AccordionPrimitive.Trigger;
export const AccordionContent = AccordionPrimitive.Content;

export const AspectRatio = AspectRatioPrimitive.Root;
export const Collapsible = CollapsiblePrimitive.Root;
export const CollapsibleTrigger = CollapsiblePrimitive.Trigger;
export const CollapsibleContent = CollapsiblePrimitive.Content;
export const Label = LabelPrimitive.Root;
export const Separator = SeparatorPrimitive.Root;
export const Toggle = TogglePrimitive.Root;
export const ToggleGroup = ToggleGroupPrimitive.Root;
export const ToggleGroupItem = ToggleGroupPrimitive.Item;

export const ScrollArea = ScrollAreaPrimitive.Root;
export const ScrollAreaViewport = ScrollAreaPrimitive.Viewport;
export const ScrollAreaScrollbar = ScrollAreaPrimitive.Scrollbar;
export const ScrollAreaThumb = ScrollAreaPrimitive.Thumb;
export const ScrollAreaCorner = ScrollAreaPrimitive.Corner;

export function ButtonGroup({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={cn("ny-shadcn-button-group", className)} />;
}

export function Kbd({ className, ...props }: ComponentPropsWithoutRef<"kbd">) {
  return <kbd {...props} className={cn("ny-shadcn-kbd", className)} />;
}
