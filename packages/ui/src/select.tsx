import * as R from "@radix-ui/react-select";
import { useContext, type ComponentPropsWithRef } from "react";
import { ThemeHost } from "./theme.js";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface SelectProps extends Omit<
  ComponentPropsWithRef<"button">,
  "type" | "value" | "defaultValue" | "onChange" | "children" | "form"
> {
  options: readonly SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  form?: string;
}
export function Select({
  options,
  value,
  defaultValue,
  onChange,
  required,
  placeholder,
  name,
  form,
  disabled,
  className = "",
  ...trigger
}: SelectProps) {
  const host = useContext(ThemeHost);
  return (
    <R.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onChange}
      name={name}
      form={form}
      required={required}
      disabled={disabled}
    >
      <R.Trigger {...trigger} className={`ny-select ${className}`}>
        <R.Value placeholder={placeholder} />
        <R.Icon asChild>
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="m4 6 4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </R.Icon>
      </R.Trigger>
      <R.Portal container={host}>
        <R.Content
          position="popper"
          sideOffset={5}
          collisionPadding={8}
          className="ny-menu"
        >
          <R.Viewport>
            {options.map((option) => (
              <R.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="ny-option"
              >
                <R.ItemText>{option.label}</R.ItemText>
                <R.ItemIndicator aria-hidden="true">✓</R.ItemIndicator>
              </R.Item>
            ))}
          </R.Viewport>
        </R.Content>
      </R.Portal>
    </R.Root>
  );
}
