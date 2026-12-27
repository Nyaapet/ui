import * as HoverCardPrimitive from "@radix-ui/react-hover-card";
import {
  createContext,
  useContext,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { FilePicker } from "../controls/Media.js";
import { Input } from "../forms/Input.js";
import { cn } from "../lib/cn.js";

export const Attachment = FilePicker;
export function Bubble({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div {...props} className={cn("ny-shadcn-bubble", className)}>
      {children}
    </div>
  );
}
export function CodeBlock({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"pre">) {
  return (
    <pre {...props} className={cn("ny-shadcn-code-block", className)}>
      <code>{children}</code>
    </pre>
  );
}
const DirectionContext = createContext<"ltr" | "rtl">("ltr");
export function DirectionProvider({
  dir,
  children,
}: {
  dir: "ltr" | "rtl";
  children: ReactNode;
}) {
  return (
    <DirectionContext.Provider value={dir}>
      <div dir={dir}>{children}</div>
    </DirectionContext.Provider>
  );
}
export function useDirection() {
  return useContext(DirectionContext);
}
export function Field({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={cn("ny-shadcn-field", className)} />;
}
export const FieldLabel = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"label">) => (
  <label {...props} className={cn("ny-shadcn-field-label", className)} />
);
export const FieldDescription = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) => (
  <p {...props} className={cn("ny-shadcn-field-description", className)} />
);
export const FieldError = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) => (
  <p
    {...props}
    role="alert"
    className={cn("ny-shadcn-field-error", className)}
  />
);
export const HoverCard = HoverCardPrimitive.Root;
export const HoverCardTrigger = HoverCardPrimitive.Trigger;
export const HoverCardContent = ({
  className,
  ...props
}: HoverCardPrimitive.HoverCardContentProps) => (
  <HoverCardPrimitive.Portal>
    <HoverCardPrimitive.Content
      {...props}
      className={cn("ny-shadcn-hover-card", className)}
    />
  </HoverCardPrimitive.Portal>
);
export function InputGroup({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={cn("ny-shadcn-input-group", className)} />;
}
export function Item({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div {...props} className={cn("ny-shadcn-item", className)} />;
}
export const ItemMedia = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-item-media", className)} />
);
export const ItemContent = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-item-content", className)} />
);
export const ItemTitle = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-item-title", className)} />
);
export const ItemDescription = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-item-description", className)} />
);
export const ItemActions = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-item-actions", className)} />
);
export const Marker = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"span">) => (
  <span {...props} className={cn("ny-shadcn-marker", className)} />
);
export function Message({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div {...props} className={cn("ny-shadcn-message", className)}>
      {children}
    </div>
  );
}
export const MessageScroller = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) => (
  <div {...props} className={cn("ny-shadcn-message-scroller", className)} />
);
export function Questionnaire({
  className,
  ...props
}: ComponentPropsWithoutRef<"form">) {
  return (
    <form {...props} className={cn("ny-shadcn-questionnaire", className)} />
  );
}
export function Textarea(props: ComponentPropsWithoutRef<"textarea">) {
  return <Input.TextArea {...props} />;
}
export const Trace = ({
  className,
  ...props
}: ComponentPropsWithoutRef<"details">) => (
  <details {...props} className={cn("ny-shadcn-trace", className)} />
);
