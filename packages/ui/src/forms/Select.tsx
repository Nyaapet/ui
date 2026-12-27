import * as Popover from "@radix-ui/react-popover";
import { ChevronDown, ChevronRight, X } from "lucide-react";
import {
  cloneElement,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from "react";
import { useFieldDisabled } from "./Form.js";
import { EmptyState } from "../primitives/empty-state.js";
import { useControlSize } from "../context.js";
import { ThemeHost } from "../theme.js";
import { useTranslation } from "../locale.js";

export interface SelectOption {
  value: string;
  label?: ReactNode;
  disabled?: boolean;
  children?: readonly SelectOption[];
  [key: string]: unknown;
}
type MenuParts<T> = Partial<
  Record<
    | "content"
    | "input"
    | "placeholder"
    | "suffix"
    | "prefix"
    | "item"
    | "itemContent"
    | "itemRemove"
    | "clear",
    T
  >
> & { popup?: { root?: T }; root?: T };
export interface SelectProps<
  V = unknown,
  O extends SelectOption = SelectOption,
> extends Omit<
  React.ComponentPropsWithoutRef<"button">,
  "value" | "defaultValue" | "onChange" | "children"
> {
  options: readonly O[];
  value?: V;
  defaultValue?: V;
  onChange?: (value: V) => void;
  mode?: "multiple" | "tags" | "combobox";
  size?: "small" | "middle" | "large";
  status?: "error" | "warning" | "";
  variant?: "borderless" | "filled" | "outlined" | "underlined";
  onOpenChange?: (open: boolean) => void;
  classNames?: MenuParts<string>;
  styles?: MenuParts<CSSProperties>;
  allowClear?: boolean | { label?: string };
  suffixIcon?: ReactNode;
  removeIcon?: ReactNode;
  notFoundContent?: ReactNode;
  loading?: boolean;
  name?: string;
  required?: boolean;
  placeholder?: string;
  getPopupContainer?: (anchor: HTMLElement) => HTMLElement;
  getInputElement?: () => ReactElement;
}
function optionLabel(option: SelectOption) {
  return option.label ?? option.value;
}
function classes(
  className: string | undefined,
  size: SelectProps["size"],
  status: string | undefined,
  variant: string | undefined,
  rootClass?: string,
) {
  return [
    "ny-ui-select",
    className,
    rootClass,
    size &&
      `ny-ui-select-${size === "small" ? "sm" : size === "large" ? "lg" : "md"}`,
    status && `ny-ui-select-status-${status}`,
    variant && `ny-ui-select-${variant}`,
  ]
    .filter(Boolean)
    .join(" ");
}
function popupContainer(
  host: HTMLElement | null | undefined,
  anchor: HTMLElement | null,
) {
  return (
    anchor?.closest<HTMLElement>('[role="dialog"],.ny-theme') ??
    host ??
    undefined
  );
}

function SingleSelect<V, O extends SelectOption>({
  options,
  value,
  defaultValue,
  onChange,
  mode,
  size,
  status,
  variant,
  className,
  classNames,
  styles,
  onOpenChange,
  disabled: disabledProp,
  allowClear,
  suffixIcon,
  notFoundContent,
  loading,
  name,
  required,
  placeholder,
  getPopupContainer,
  getInputElement,
  ...triggerProps
}: SelectProps<V, O>) {
  const { t } = useTranslation();
  const host = useContext(ThemeHost);
  const disabled = useFieldDisabled(disabledProp);
  const resolvedSize = useControlSize(size);
  const controlled = value !== undefined;
  const initial = String(value ?? defaultValue ?? "");
  const [current, setCurrent] = useState(initial);
  const selectedValue = controlled ? String(value ?? "") : current;
  const selected = options.find(
    (option) => String(option.value) === selectedValue,
  );
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const clearable = Boolean(allowClear && selectedValue && !disabled);
  const triggerClass = classes(
    className,
    resolvedSize,
    status,
    variant,
    classNames?.root,
  );
  if (mode === "multiple" || mode === "tags") {
    return (
      <MultiSelect
        {...({
          options,
          value,
          defaultValue,
          onChange,
          size,
          status,
          variant,
          className,
          classNames,
          styles,
          onOpenChange,
          disabled: disabledProp,
          allowClear,
          suffixIcon,
          notFoundContent,
          loading,
          name,
          required,
          placeholder,
          getInputElement,
          ...triggerProps,
        } as SelectProps<V, O>)}
      />
    );
  }
  if (mode === "combobox") {
    return (
      <ComboSelect
        {...({
          options,
          value,
          defaultValue,
          onChange,
          size,
          status,
          variant,
          className,
          classNames,
          onOpenChange,
          disabled: disabledProp,
          allowClear,
          suffixIcon,
          notFoundContent,
          loading,
          name,
          required,
          placeholder,
          getInputElement,
          ...triggerProps,
        } as SelectProps<V, O>)}
      />
    );
  }
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange?.(next);
      }}
    >
      <span className="ny-ui-select-wrap" style={styles?.root}>
        <Popover.Anchor asChild>
          <button
            {...triggerProps}
            ref={setAnchor}
            type="button"
            className={triggerClass}
            style={styles?.root}
            disabled={disabled}
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-busy={loading || undefined}
            onMouseDown={(event) => {
              triggerProps.onMouseDown?.(event);
              if (!disabled && !open) {
                event.preventDefault();
                setOpen(true);
                onOpenChange?.(true);
              }
            }}
            onClick={(event) => {
              triggerProps.onClick?.(event);
              if (!disabled && !open) {
                setOpen(true);
                onOpenChange?.(true);
              }
            }}
          >
            <span>{selected ? optionLabel(selected) : placeholder}</span>
            {suffixIcon === undefined ? (
              <ChevronDown size="1em" aria-hidden="true" />
            ) : (
              suffixIcon
            )}
          </button>
        </Popover.Anchor>
        {clearable && (
          <button
            type="button"
            className="ny-ui-select-clear"
            aria-label={
              typeof allowClear === "object"
                ? (allowClear.label ?? t("actions.clear"))
                : t("actions.clear")
            }
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              if (!controlled) setCurrent("");
              onChange?.("" as V);
            }}
          >
            <X size="1em" aria-hidden="true" />
          </button>
        )}
      </span>
      <Popover.Portal
        container={getPopupContainer?.(anchor!) ?? popupContainer(host, anchor)}
      >
        <Popover.Content
          className={classNames?.popup?.root ?? "ny-menu"}
          style={styles?.popup?.root}
          role="listbox"
          sideOffset={5}
        >
          {options.length ? (
            options.map((option) => (
              <button
                key={String(option.value)}
                type="button"
                role="option"
                aria-selected={String(option.value) === selectedValue}
                aria-disabled={option.disabled || undefined}
                disabled={option.disabled}
                className={classNames?.item ?? "ny-option"}
                style={styles?.item}
                onClick={() => {
                  if (!controlled) setCurrent(String(option.value));
                  onChange?.(String(option.value) as V);
                  setOpen(false);
                  onOpenChange?.(false);
                }}
              >
                <span className="ny-ui-select-item-option-content">
                  {optionLabel(option)}
                </span>
                {String(option.value) === selectedValue && (
                  <span aria-hidden="true">✓</span>
                )}
              </button>
            ))
          ) : loading ? (
            <span role="status">{t("status.loading")}</span>
          ) : (
            (notFoundContent ?? <EmptyState description={t("status.noData")} />)
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function MultiSelect<V, O extends SelectOption>(props: SelectProps<V, O>) {
  const { t } = useTranslation();
  const host = useContext(ThemeHost);
  const {
    options,
    value,
    defaultValue,
    onChange,
    size,
    status,
    variant,
    className,
    classNames,
    onOpenChange,
    disabled: disabledProp,
    allowClear,
    suffixIcon,
    notFoundContent,
    loading,
    name: _name,
    required: _required,
    placeholder,
    styles: _styles,
    mode: _mode,
    removeIcon: _removeIcon,
    getPopupContainer: _getPopupContainer,
    getInputElement: _getInputElement,
    ...buttonProps
  } = props;
  const disabled = useFieldDisabled(disabledProp);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() =>
      listRef.current
        ?.querySelector<HTMLButtonElement>('[role="option"]:not(:disabled)')
        ?.focus(),
    );
  }, [open]);
  const controlled = value !== undefined;
  const initial = Array.isArray(value)
    ? value.map(String)
    : Array.isArray(defaultValue)
      ? defaultValue.map(String)
      : [];
  const [local, setLocal] = useState<string[]>(initial);
  const selected = controlled
    ? Array.isArray(value)
      ? value.map(String)
      : []
    : local;
  const labels = selected
    .map((item) =>
      optionLabel(
        options.find((option) => String(option.value) === item) ?? {
          value: item,
        },
      ),
    )
    .join(", ");
  const setSelected = (next: string[]) => {
    if (!controlled) setLocal(next);
    onChange?.(next as V);
  };
  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        onOpenChange?.(next);
      }}
    >
      <span className="ny-ui-select-wrap">
        <Popover.Trigger asChild>
          <button
            {...buttonProps}
            ref={triggerRef}
            type="button"
            className={classes(
              className,
              size,
              status,
              variant,
              classNames?.root,
            )}
            disabled={disabled}
            aria-expanded={open}
            aria-haspopup="listbox"
            data-placeholder={!labels || undefined}
            onKeyDown={(event) => {
              buttonProps.onKeyDown?.(event);
              if (
                !event.defaultPrevented &&
                ["ArrowDown", "Enter", " "].includes(event.key)
              ) {
                event.preventDefault();
                setOpen(true);
              }
            }}
          >
            <span>{labels || placeholder}</span>
            {suffixIcon ?? <ChevronDown size="1em" aria-hidden="true" />}
          </button>
        </Popover.Trigger>
        {allowClear && selected.length > 0 && !disabled && (
          <button
            type="button"
            className="ny-ui-select-clear"
            aria-label={
              typeof allowClear === "object"
                ? (allowClear.label ?? t("actions.clear"))
                : t("actions.clear")
            }
            onClick={() => setSelected([])}
          >
            <X size="1em" aria-hidden="true" />
          </button>
        )}
      </span>
      <Popover.Portal container={popupContainer(host, null)}>
        <Popover.Content
          ref={listRef}
          className={classNames?.popup?.root ?? "ny-menu"}
          role="listbox"
          sideOffset={5}
        >
          {options.length ? (
            options.map((option) => {
              const item = String(option.value);
              const checked = selected.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  role="option"
                  aria-selected={checked}
                  disabled={option.disabled}
                  className="ny-option"
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      setOpen(false);
                      triggerRef.current?.focus();
                    }
                    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                      event.preventDefault();
                      const options = Array.from(
                        listRef.current?.querySelectorAll<HTMLButtonElement>(
                          '[role="option"]:not(:disabled)',
                        ) ?? [],
                      );
                      const currentIndex = options.indexOf(event.currentTarget);
                      const nextIndex =
                        event.key === "ArrowDown"
                          ? (currentIndex + 1) % options.length
                          : (currentIndex - 1 + options.length) %
                            options.length;
                      options[nextIndex]?.focus();
                    }
                  }}
                  onClick={() =>
                    setSelected(
                      checked
                        ? selected.filter((value) => value !== item)
                        : [...selected, item],
                    )
                  }
                >
                  <span>{optionLabel(option)}</span>
                  {checked && <span aria-hidden="true">✓</span>}
                </button>
              );
            })
          ) : loading ? (
            <span role="status">{t("status.loading")}</span>
          ) : (
            (notFoundContent ?? <EmptyState description={t("status.noData")} />)
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function ComboSelect<V, O extends SelectOption>({
  options,
  value,
  defaultValue,
  onChange,
  className,
  classNames,
  size: _size,
  status: _status,
  variant: _variant,
  mode: _mode,
  allowClear: _allowClear,
  suffixIcon: _suffixIcon,
  removeIcon: _removeIcon,
  notFoundContent: _notFoundContent,
  loading: _loading,
  name: _name,
  required: _required,
  placeholder: _placeholder,
  getPopupContainer: _getPopupContainer,
  getInputElement,
  ...props
}: SelectProps<V, O>) {
  const { t } = useTranslation();
  const host = useContext(ThemeHost);
  const disabled = useFieldDisabled(props.disabled);
  const controlled = value !== undefined;
  const [local, setLocal] = useState(String(value ?? defaultValue ?? ""));
  const current = controlled ? String(value ?? "") : local;
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const comboListRef = useRef<HTMLDivElement>(null);
  const matches = options.filter((option) =>
    String(option.label ?? option.value)
      .toLowerCase()
      .includes(current.toLowerCase()),
  );
  const input = getInputElement?.();
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() =>
      comboListRef.current
        ?.querySelector<HTMLButtonElement>(
          'button[role="option"]:not(:disabled)',
        )
        ?.focus(),
    );
  }, [open]);
  const inputNode =
    input && isValidElement(input) ? (
      cloneElement(input as ReactElement<any>, {
        value: current,
        disabled,
        onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
          if (!controlled) setLocal(event.currentTarget.value);
          onChange?.(event.currentTarget.value as V);
          setOpen(true);
        },
      })
    ) : (
      <input
        {...(props as React.ComponentPropsWithoutRef<"input">)}
        className={[
          "ny-ui-input",
          className,
          _size &&
            `ny-ui-input-${_size === "small" ? "sm" : _size === "large" ? "lg" : "md"}`,
        ]
          .filter(Boolean)
          .join(" ")}
        value={current}
        disabled={disabled}
        placeholder={_placeholder}
        aria-expanded={open}
        role="combobox"
        onChange={(event) => {
          if (!controlled) setLocal(event.currentTarget.value);
          onChange?.(event.currentTarget.value as V);
          setOpen(true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setOpen(false);
            return;
          }
          if (event.key === "ArrowDown" || event.key === "Enter") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      />
    );
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{inputNode}</Popover.Trigger>
      <Popover.Portal container={popupContainer(host, null)}>
        <Popover.Content
          ref={comboListRef}
          className="ny-menu"
          role="listbox"
          sideOffset={5}
        >
          {matches.length ? (
            matches.map((option) => (
              <button
                type="button"
                role="option"
                className="ny-option"
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    event.preventDefault();
                    setOpen(false);
                  }
                  if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
                  const items = Array.from(
                    comboListRef.current?.querySelectorAll<HTMLButtonElement>(
                      '[role="option"]:not(:disabled)',
                    ) ?? [],
                  );
                  const index = items.indexOf(event.currentTarget);
                  const next =
                    items[index + (event.key === "ArrowDown" ? 1 : -1)];
                  if (next) {
                    event.preventDefault();
                    next.focus();
                  }
                }}
                key={String(option.value)}
                onClick={() => {
                  if (!controlled) setLocal(String(option.value));
                  onChange?.(String(option.value) as V);
                  setOpen(false);
                }}
              >
                {optionLabel(option)}
              </button>
            ))
          ) : _loading ? (
            <span role="status">{t("status.loading")}</span>
          ) : (
            (_notFoundContent ?? (
              <EmptyState description={t("status.noData")} />
            ))
          )}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export function Select<V = unknown, O extends SelectOption = SelectOption>(
  props: SelectProps<V, O>,
) {
  return <SingleSelect {...props} />;
}

export function AutoComplete<O extends SelectOption = SelectOption>({
  children,
  ...props
}: SelectProps<string, O> & { children?: ReactNode }) {
  return (
    <Select<string, O>
      {...props}
      mode="combobox"
      getInputElement={
        isValidElement(children) ? () => children as ReactElement : undefined
      }
    />
  );
}

interface CascadeOption extends SelectOption {
  children?: readonly CascadeOption[];
}
export function CascaderPanel<O extends CascadeOption = CascadeOption>({
  options,
  value,
  onChange,
  disabled,
  className,
  ...props
}: {
  options: readonly O[];
  value?: readonly string[];
  onChange?: (values: string[]) => void;
  disabled?: boolean;
  className?: string;
} & Omit<React.ComponentPropsWithoutRef<"div">, "onChange">) {
  const [localPath, setLocalPath] = useState<string[]>(
    () => value?.map(String) ?? [],
  );
  const currentPath = value?.map(String) ?? localPath;
  const levels: CascadeOption[][] = [Array.from(options)];
  let currentOptions: readonly CascadeOption[] = options;
  for (const segment of currentPath) {
    const selected = currentOptions.find(
      (option) => String(option.value) === segment,
    );
    if (!selected?.children?.length) break;
    currentOptions = selected.children;
    levels.push(Array.from(currentOptions));
  }
  return (
    <div
      {...props}
      className={`ny-ui-cascader-panel ${className ?? ""}`}
      role="listbox"
      aria-disabled={disabled || undefined}
    >
      {levels.map((items, level) => (
        <div className="ny-ui-cascader-menu" role="group" key={level}>
          {items.map((option) => {
            const optionValue = String(option.value);
            const active = currentPath[level] === optionValue;
            const hasChildren = Boolean(option.children?.length);
            return (
              <button
                type="button"
                key={optionValue}
                role="option"
                aria-selected={active}
                aria-expanded={hasChildren ? active : undefined}
                disabled={disabled || option.disabled}
                className={`ny-ui-cascader-menu-item ${active ? "ny-ui-cascader-menu-item-active" : ""}`}
                onClick={() => {
                  const nextPath = [
                    ...currentPath.slice(0, level),
                    optionValue,
                  ];
                  if (!hasChildren) {
                    if (value === undefined) setLocalPath(nextPath);
                    onChange?.(nextPath);
                  } else if (value === undefined) {
                    setLocalPath(nextPath);
                  }
                }}
              >
                <span className="ny-ui-cascader-menu-item-content">
                  {optionLabel(option)}
                </span>
                {hasChildren && <ChevronRight size="1em" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
export const Cascader = { Panel: CascaderPanel };
