import type { ComponentPropsWithRef } from "react";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: "default" | "primary" | "ghost";
  loading?: boolean;
}
export function Button({
  type = "button",
  variant = "default",
  disabled,
  loading = false,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`ny-button ${className}`}
      type={type}
      data-variant={variant}
      disabled={disabled || loading}
      aria-busy={loading || props["aria-busy"]}
    >
      {loading && <span aria-hidden="true" className="ny-spinner" />}
      {children}
    </button>
  );
}
