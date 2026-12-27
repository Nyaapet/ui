import { useControlsDisabled } from "./context.js";
import { ShadcnButton } from "./primitives/shadcn-button.js";
import type { ComponentPropsWithRef } from "react";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?:
    | "default"
    | "primary"
    | "destructive"
    | "outline"
    | "secondary"
    | "ghost"
    | "link";
  size?: "default" | "sm" | "lg" | "icon";
  loading?: boolean;
}
export function Button({
  type = "button",
  variant = "default",
  disabled,
  loading = false,
  className = "",
  size = "default",
  children,
  ...props
}: ButtonProps) {
  const inherited = useControlsDisabled();
  return (
    <ShadcnButton
      {...props}
      className={className}
      type={type}
      disabled={(disabled ?? inherited) || loading}
      aria-busy={loading || props["aria-busy"]}
      data-loading={loading || undefined}
      variant={variant}
      size={size}
    >
      {loading && <span aria-hidden="true" className="ny-spinner" />}
      {loading && children != null ? (
        <span className="ny-button-label">{children}</span>
      ) : (
        children
      )}
    </ShadcnButton>
  );
}

export function ButtonElement({
  disabled,
  loading,
  ...props
}: ComponentPropsWithRef<"button"> & { loading?: boolean }) {
  const inherited = useControlsDisabled();
  return (
    <button
      {...props}
      disabled={(disabled ?? inherited) || loading}
      aria-busy={loading || props["aria-busy"]}
    />
  );
}
