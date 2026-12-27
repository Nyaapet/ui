/**
 * shadcn-compatible entry point.
 * Existing Nyaapet exports remain available from the package root.
 */
export {
  ShadcnButton as Button,
  shadcnButtonVariants as buttonVariants,
  type ShadcnButtonProps as ButtonProps,
} from "../primitives/shadcn-button.js";
export { Input } from "../input.js";
export { Checkbox, Radio, Segmented, Slider, Switch } from "../forms/index.js";
export { Select } from "../select.js";
export { Popover, Tooltip, Menu } from "../overlays/index.js";
export { Tabs } from "../display/disclosure.js";
export {
  Card,
  Empty,
  Skeleton,
  Breadcrumb,
  Divider,
} from "../display/surfaces.js";
export {
  Avatar,
  Badge,
  Alert,
  Progress,
  Spin as Spinner,
} from "../display/controls.js";
export { Table, Pagination } from "../table/index.js";

export {
  Accordion,
  AccordionItem,
  AccordionHeader,
  AccordionTrigger,
  AccordionContent,
  AspectRatio,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  Label,
  Separator,
  ScrollArea,
  ScrollAreaViewport,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaCorner,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  ButtonGroup,
  Kbd,
} from "./core.js";
export {
  ContextMenu,
  Menubar,
  NavigationMenu,
  NativeSelect,
  DataTable,
  Resizable,
} from "./compat.js";
export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "./carousel.js";
export {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  type ChartConfig,
} from "./chart.js";
export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "./command.js";
export {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator,
} from "./input-otp.js";
export {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarContent,
  SidebarHeader,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarRail,
  SidebarSeparator,
  SidebarInput,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
} from "./sidebar.js";
export {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
} from "./toast.js";
export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogClose,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  Sheet,
  SheetTrigger,
  SheetPortal,
  SheetClose,
  SheetOverlay,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
} from "./dialog.js";
export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuRadioGroup,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuArrow,
} from "./dropdown-menu.js";
export { Combobox, type ComboboxOption } from "./combobox.js";
export { Calendar, DatePicker } from "./date-picker.js";
export {
  Attachment,
  Bubble,
  CodeBlock,
  DirectionProvider,
  useDirection,
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
  InputGroup,
  Item,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemActions,
  Marker,
  Message,
  MessageScroller,
  Questionnaire,
  Textarea,
  Trace,
} from "./missing.js";
export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "./dialog.js";
export { Drawer } from "../overlays/dialog.js";
export { RadioGroup, RadioGroupItem } from "../primitives/radio-group.js";
export { Typography } from "../display/typography.js";
export {
  Tabs as ShadcnTabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "./tabs.js";
export {
  Select as ShadcnSelect,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from "./select.js";
