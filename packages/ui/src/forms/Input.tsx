import { Primitive } from "@radix-ui/react-primitive";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ChangeEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useFieldDisabled } from "./Form.js";
import { useControlSize } from "../context.js";
import { useTranslation } from "../locale.js";
import { X } from "lucide-react";

export interface InputRef {
  input: HTMLInputElement | null;
  focus: () => void;
  blur: () => void;
}
export type TextAreaRef = HTMLTextAreaElement;
type Size = "small" | "middle" | "large";
type InputStyle = {
  size?: Size;
  status?: "error" | "warning" | "";
  variant?: "outlined" | "borderless" | "filled" | "underlined";
};
export interface InputProps
  extends
    Omit<ComponentPropsWithoutRef<"input">, "size" | "onChange" | "prefix">,
    InputStyle {
  allowClear?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  addonBefore?: ReactNode;
  addonAfter?: ReactNode;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onClear?: () => void;
  onPressEnter?: (event: KeyboardEvent<HTMLInputElement>) => void;
}
function fieldClass(
  prefix: string,
  { size, variant, status }: InputStyle,
  className = "",
  includePrefix = true,
) {
  return [
    includePrefix && prefix,
    className,
    size &&
      `${prefix}-${size === "small" ? "sm" : size === "large" ? "lg" : "md"}`,
    variant && `${prefix}-${variant}`,
    status && `${prefix}-status-${status}`,
  ]
    .filter(Boolean)
    .join(" ");
}

const TextInput = forwardRef<InputRef, InputProps>(function TextInput(
  {
    disabled: disabledProp,
    size,
    status,
    variant,
    className,
    allowClear,
    prefix,
    suffix,
    addonBefore,
    addonAfter,
    onChange,
    onClear,
    onPressEnter,
    onKeyDown,
    defaultValue,
    value,
    readOnly,
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const disabled = useFieldDisabled(disabledProp);
  const resolvedSize = useControlSize(size);
  const input = useRef<HTMLInputElement>(null);
  const controlled = value !== undefined;
  const [filled, setFilled] = useState(
    () => String(defaultValue ?? "").length > 0,
  );
  const clearable = Boolean(
    allowClear &&
    !disabled &&
    !readOnly &&
    (controlled ? String(value ?? "").length > 0 : filled),
  );
  useImperativeHandle(ref, () => ({
    input: input.current,
    focus: () => input.current?.focus(),
    blur: () => input.current?.blur(),
  }));
  useEffect(() => {
    if (!controlled && input.current) setFilled(input.current.value.length > 0);
  }, [controlled]);
  function clear() {
    const field = input.current;
    if (!field || !clearable) return;
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set;
    setter?.call(field, "");
    field.dispatchEvent(new Event("input", { bubbles: true }));
    onClear?.();
    field.focus();
  }
  const wrapper = Boolean(prefix || suffix || allowClear);
  const inputNode = (
    <Primitive.input
      {...props}
      ref={input}
      disabled={disabled}
      readOnly={readOnly}
      defaultValue={defaultValue}
      value={value}
      className={fieldClass(
        "ny-ui-input",
        { size: resolvedSize, status, variant },
        className,
      )}
      data-ny-ui-clearable={allowClear || undefined}
      onChange={(event) => {
        if (!controlled) setFilled(event.currentTarget.value.length > 0);
        onChange?.(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.key === "Enter") onPressEnter?.(event);
        if (
          event.key === "Escape" &&
          clearable &&
          !event.nativeEvent.isComposing
        ) {
          event.preventDefault();
          clear();
        }
      }}
    />
  );
  const content = wrapper ? (
    <span
      className={`ny-ui-input-affix-wrapper ${fieldClass("ny-ui-input", { size: resolvedSize, status, variant }, "", false)}`}
    >
      {prefix && <span className="ny-ui-input-prefix">{prefix}</span>}
      {inputNode}
      {clearable && (
        <Primitive.button
          type="button"
          className="ny-ui-input-clear-icon"
          aria-label={t("actions.clear")}
          onMouseDown={(event) => event.preventDefault()}
          onClick={clear}
        >
          <X size={12} aria-hidden="true" />
        </Primitive.button>
      )}
      {suffix && <span className="ny-ui-input-suffix">{suffix}</span>}
    </span>
  ) : (
    inputNode
  );
  if (addonBefore || addonAfter)
    return (
      <span className="ny-ui-input-group">
        <span className="ny-ui-input-group-addon">{addonBefore}</span>
        {content}
        <span className="ny-ui-input-group-addon">{addonAfter}</span>
      </span>
    );
  return content;
});

interface TextAreaProps extends Omit<
  ComponentPropsWithoutRef<"textarea">,
  "onChange"
> {
  status?: InputStyle["status"];
  allowClear?: boolean;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  onChange?: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  onClear?: () => void;
}
const TextArea = forwardRef<TextAreaRef, TextAreaProps>(function TextArea(
  {
    disabled: disabledProp,
    status,
    className,
    allowClear,
    autoSize,
    onChange,
    onClear,
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const disabled = useFieldDisabled(disabledProp);
  const node = useRef<HTMLTextAreaElement>(null);
  const [filled, setFilled] = useState(
    () => String(props.defaultValue ?? "").length > 0,
  );
  const clearable = Boolean(
    allowClear && !disabled && !props.readOnly && filled,
  );
  useImperativeHandle(ref, () => node.current!);
  const clear = () => {
    if (!node.current || !clearable) return;
    node.current.value = "";
    setFilled(false);
    onClear?.();
    node.current.focus();
  };
  return (
    <span className="ny-ui-input-textarea-affix-wrapper">
      <textarea
        {...props}
        rows={typeof autoSize === "object" ? autoSize.minRows : undefined}
        ref={node}
        disabled={disabled}
        className={fieldClass("ny-ui-input", { status }, className)}
        onChange={(event) => {
          setFilled(event.currentTarget.value.length > 0);
          onChange?.(event);
        }}
      />
      {clearable && (
        <Primitive.button
          type="button"
          className="ny-ui-input-clear-icon"
          aria-label={t("actions.clear")}
          onClick={clear}
        >
          <X size={12} aria-hidden="true" />
        </Primitive.button>
      )}
    </span>
  );
});

function Password(props: InputProps) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  const disabled = useFieldDisabled(props.disabled);
  return (
    <TextInput
      {...props}
      type={visible ? "text" : "password"}
      suffix={
        <Primitive.button
          className="ny-ui-input-password-icon"
          type="button"
          disabled={disabled}
          aria-label={t(
            visible ? "controls.hidePassword" : "controls.showPassword",
          )}
          aria-pressed={visible}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setVisible(!visible)}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            width="1em"
            height="1em"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
            <circle cx="12" cy="12" r="3" />
            {visible && <path d="m3 3 18 18" />}
          </svg>
        </Primitive.button>
      }
    />
  );
}

type SearchProps = Omit<InputProps, "onSearch"> & {
  onSearch?: (value: string) => void;
  enterButton?: ReactNode;
  loading?: boolean;
};
function Search({
  onSearch,
  enterButton,
  loading,
  disabled: providedDisabled,
  onPressEnter,
  style,
  className,
  onChange,
  size,
  status,
  ...props
}: SearchProps) {
  const { t } = useTranslation();
  const ref = useRef<InputRef>(null);
  const disabled = useFieldDisabled(providedDisabled);
  const searchLabel =
    typeof enterButton === "string" ? enterButton : t("controls.search");
  const search = () => {
    if (!disabled && !loading) onSearch?.(ref.current?.input?.value ?? "");
  };
  return (
    <span
      className={`ny-ui-input-search ${fieldClass("ny-ui-input-search", { size, status }, className, false)}`}
      style={style}
    >
      <TextInput
        type="search"
        {...props}
        size={size}
        status={status}
        ref={ref}
        disabled={disabled}
        onChange={onChange}
        onClear={() => {
          props.onClear?.();
          if (!disabled && !loading) onSearch?.("");
        }}
        onPressEnter={(event) => {
          onPressEnter?.(event);
          if (!event.defaultPrevented && !event.nativeEvent.isComposing) {
            event.preventDefault();
            search();
          }
        }}
      />
      <Primitive.button
        type="button"
        className="ny-ui-input-search-button"
        aria-label={searchLabel}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        onClick={search}
      >
        {enterButton === true || !enterButton
          ? t("controls.search")
          : enterButton}
      </Primitive.button>
    </span>
  );
}

export const Input = Object.assign(TextInput, { TextArea, Password, Search });

export interface InputNumberProps<
  T extends number | string = number,
> extends Omit<
  ComponentPropsWithoutRef<"input">,
  "size" | "value" | "defaultValue" | "onChange"
> {
  size?: Size;
  status?: InputStyle["status"];
  value?: T | null;
  defaultValue?: T;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  suffix?: ReactNode;
  onChange?: (value: T | null) => void;
}
export function InputNumber<T extends number | string = number>({
  size,
  status,
  disabled,
  className,
  value,
  defaultValue,
  min,
  max,
  step = 1,
  precision,
  suffix,
  onChange,
  ...props
}: InputNumberProps<T>) {
  const resolvedSize = useControlSize(size);
  const inheritedDisabled = useFieldDisabled(disabled);
  const [local, setLocal] = useState<T | null>(defaultValue ?? null);
  const current = value === undefined ? local : value;
  function change(raw: string) {
    if (raw === "") {
      if (value === undefined) setLocal(null);
      onChange?.(null);
      return;
    }
    const number = Number(raw);
    if (!Number.isFinite(number)) return;
    const next = (
      precision == null ? number : Number(number.toFixed(precision))
    ) as T;
    if (value === undefined) setLocal(next);
    onChange?.(next);
  }
  return (
    <span
      className={`ny-ui-input-number ${fieldClass("ny-ui-input-number", { size: resolvedSize, status }, className, false)}`}
    >
      <Primitive.input
        {...props}
        type="number"
        className="ny-ui-input-number-input"
        min={min}
        max={max}
        step={step}
        disabled={inheritedDisabled}
        value={current == null ? "" : String(current)}
        onChange={(event) => change(event.currentTarget.value)}
      />
      {suffix && <span className="ny-ui-input-number-suffix">{suffix}</span>}
    </span>
  );
}
