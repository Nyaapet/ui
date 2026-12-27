import {
  createContext,
  useContext,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn.js";
import { ShadcnButton } from "../primitives/shadcn-button.js";
const SidebarContext = createContext<{
  open: boolean;
  setOpen: (open: boolean) => void;
}>({ open: true, setOpen: () => {} });
export function SidebarProvider({
  children,
  defaultOpen = true,
}: {
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <SidebarContext.Provider value={{ open, setOpen }}>
      <div
        className="ny-shadcn-sidebar-provider"
        data-state={open ? "expanded" : "collapsed"}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
}
export function Sidebar({
  className,
  ...props
}: ComponentPropsWithoutRef<"aside">) {
  const { open } = useContext(SidebarContext);
  return (
    <aside
      {...props}
      className={cn("ny-shadcn-sidebar", className)}
      data-state={open ? "expanded" : "collapsed"}
    />
  );
}
export function SidebarTrigger(
  props: ComponentPropsWithoutRef<typeof ShadcnButton>,
) {
  const { open, setOpen } = useContext(SidebarContext);
  return (
    <ShadcnButton
      {...props}
      aria-label={props["aria-label"] ?? "Toggle sidebar"}
      onClick={(event) => {
        props.onClick?.(event);
        setOpen(!open);
      }}
    />
  );
}
export const SidebarContent = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-sidebar-content", className)} />
);
export const SidebarHeader = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-sidebar-header", className)} />
);
export const SidebarFooter = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-sidebar-footer", className)} />
);
export const SidebarGroup = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-sidebar-group", className)} />
);
export const SidebarGroupLabel = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-sidebar-group-label", className)} />
);
export const SidebarGroupContent = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div
    {...props}
    className={cn("ny-shadcn-sidebar-group-content", className)}
  />
);
export const SidebarMenu = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"ul">) => (
  <ul {...props} className={cn("ny-shadcn-sidebar-menu", className)} />
);
export const SidebarMenuItem = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"li">) => (
  <li {...props} className={cn("ny-shadcn-sidebar-menu-item", className)} />
);
export const SidebarMenuButton = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof ShadcnButton>) => (
  <ShadcnButton
    {...props}
    className={cn("ny-shadcn-sidebar-menu-button", className)}
  />
);

export function useSidebar() {
  return useContext(SidebarContext);
}
export const SidebarInset = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"main">) => (
  <main {...props} className={cn("ny-shadcn-sidebar-inset", className)} />
);
export const SidebarRail = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"button">) => (
  <button
    type="button"
    {...props}
    className={cn("ny-shadcn-sidebar-rail", className)}
    aria-label={props["aria-label"] ?? "Toggle sidebar"}
  />
);
export const SidebarSeparator = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-sidebar-separator", className)} />
);
export const SidebarInput = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"input">) => (
  <input {...props} className={cn("ny-shadcn-sidebar-input", className)} />
);
export const SidebarMenuAction = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"button">) => (
  <button
    type="button"
    {...props}
    className={cn("ny-shadcn-sidebar-menu-action", className)}
  />
);
export const SidebarMenuBadge = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"span">) => (
  <span {...props} className={cn("ny-shadcn-sidebar-menu-badge", className)} />
);
export const SidebarMenuSub = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"ul">) => (
  <ul {...props} className={cn("ny-shadcn-sidebar-menu-sub", className)} />
);
export const SidebarMenuSubItem = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"li">) => (
  <li {...props} className={cn("ny-shadcn-sidebar-menu-sub-item", className)} />
);
export const SidebarMenuSubButton = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof ShadcnButton>) => (
  <ShadcnButton
    {...props}
    className={cn("ny-shadcn-sidebar-menu-sub-button", className)}
  />
);
