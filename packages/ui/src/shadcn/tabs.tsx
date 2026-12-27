import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "../lib/cn.js";
export const Tabs = TabsPrimitive.Root;
export const TabsList = ({
  className,
  ...props
}: TabsPrimitive.TabsListProps) => (
  <TabsPrimitive.List
    {...props}
    className={cn("ny-shadcn-tabs-list", className)}
  />
);
export const TabsTrigger = ({
  className,
  ...props
}: TabsPrimitive.TabsTriggerProps) => (
  <TabsPrimitive.Trigger
    {...props}
    className={cn("ny-shadcn-tabs-trigger", className)}
  />
);
export const TabsContent = ({
  className,
  ...props
}: TabsPrimitive.TabsContentProps) => (
  <TabsPrimitive.Content
    {...props}
    className={cn("ny-shadcn-tabs-content", className)}
  />
);
