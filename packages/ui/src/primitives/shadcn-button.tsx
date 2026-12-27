import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../lib/cn.js";

/** shadcn/ui Button source pattern with Nyaapet's Apple token classes. */
export const shadcnButtonVariants = cva(
  "ny-button inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "ny-button-default",
        primary: "ny-button-primary",
        destructive: "ny-button-destructive",
        outline: "ny-button-outline",
        secondary: "ny-button-secondary",
        ghost: "ny-button-ghost",
        link: "ny-button-link",
      },
      size: {
        default: "ny-button-size-default",
        sm: "ny-button-size-sm",
        lg: "ny-button-size-lg",
        icon: "ny-button-size-icon",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ShadcnButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof shadcnButtonVariants> {
  asChild?: boolean;
}

export const ShadcnButton = React.forwardRef<
  HTMLButtonElement,
  ShadcnButtonProps
>(function ShadcnButton(
  { className, variant, size, asChild = false, ...props },
  ref,
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      {...props}
      ref={ref}
      className={cn(shadcnButtonVariants({ variant, size }), className)}
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
    />
  );
});
ShadcnButton.displayName = "ShadcnButton";
