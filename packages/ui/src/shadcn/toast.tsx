import * as ToastPrimitive from "@radix-ui/react-toast";
import { cn } from "../lib/cn.js";
export const ToastProvider = ToastPrimitive.Provider;
export const ToastViewport = ({
  className,
  ...props
}: ToastPrimitive.ToastViewportProps) => (
  <ToastPrimitive.Viewport
    {...props}
    className={cn("ny-shadcn-toast-viewport", className)}
  />
);
export const Toast = ({ className, ...props }: ToastPrimitive.ToastProps) => (
  <ToastPrimitive.Root
    {...props}
    className={cn("ny-shadcn-toast", className)}
  />
);
export const ToastTitle = ({
  className,
  ...props
}: ToastPrimitive.ToastTitleProps) => (
  <ToastPrimitive.Title
    {...props}
    className={cn("ny-shadcn-toast-title", className)}
  />
);
export const ToastDescription = ({
  className,
  ...props
}: ToastPrimitive.ToastDescriptionProps) => (
  <ToastPrimitive.Description
    {...props}
    className={cn("ny-shadcn-toast-description", className)}
  />
);
export const ToastAction = ({
  className,
  ...props
}: ToastPrimitive.ToastActionProps) => (
  <ToastPrimitive.Action
    {...props}
    className={cn("ny-shadcn-toast-action", className)}
  />
);
export const ToastClose = ({
  className,
  ...props
}: ToastPrimitive.ToastCloseProps) => (
  <ToastPrimitive.Close
    {...props}
    className={cn("ny-shadcn-toast-close", className)}
  />
);
