import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { ConfigProvider, useControlsDisabled } from "../context.js";
import { useTranslation } from "../locale.js";

type Column = { span?: number; offset?: number; flex?: CSSProperties["flex"] };
type Layout = "horizontal" | "inline" | "vertical";
type NamePart = string | number;
export type NamePath = NamePart | readonly NamePart[];
export type FieldRule = {
  required?: boolean;
  whitespace?: boolean;
  message?: ReactNode;
};

interface LayoutProps {
  labelCol?: Column;
  wrapperCol?: Column;
  labelAlign?: "left" | "right";
  colon?: boolean;
  layout?: Layout;
}

export interface FormInstance<Values = Record<string, unknown>> {
  getFieldsValue(): Values;
  getFieldValue(name: NamePath): unknown;
  setFieldsValue(values: Partial<Values>): void;
  resetFields(names?: NamePath[]): void;
  submit(): void;
  validateFields(): Promise<Values>;
}

export interface FormProps<Values = Record<string, unknown>>
  extends
    Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "onChange">,
    LayoutProps {
  form?: FormInstance<Values>;
  initialValues?: Partial<Values>;
  onFinish?: (values: Values) => void | Promise<void>;
  onValuesChange?: (changedValues: Partial<Values>, values: Values) => void;
  validateMessages?: Record<string, string>;
  disabled?: boolean;
  requiredMark?: boolean;
  component?: false;
}

type FormContextValue = {
  controller: FormController;
  layout: LayoutProps & {
    name?: string;
    disabled?: boolean;
    requiredMark?: boolean;
    validateMessages?: Record<string, string>;
  };
  path: NamePart[];
};
const FormContext = createContext<FormContextValue | null>(null);
const FormLayout = createContext<
  LayoutProps & { name?: string; disabled?: boolean; requiredMark?: boolean }
>({});

export function useFieldDisabled(disabled?: boolean) {
  const fromApp = useControlsDisabled();
  const form = useContext(FormLayout);
  return disabled ?? form.disabled ?? fromApp;
}

function pathParts(name: NamePath | undefined): NamePart[] {
  if (name === undefined) return [];
  return typeof name === "string" || typeof name === "number"
    ? [name]
    : [...name];
}
function pathKey(path: readonly NamePart[]) {
  return path.map(String).join(".");
}
function readAt(source: unknown, path: readonly NamePart[]) {
  let current = source as any;
  for (const part of path) {
    if (current == null) return undefined;
    current = current[part];
  }
  return current;
}
function cloneValue<T>(value: T): T {
  if (Array.isArray(value)) return value.map(cloneValue) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [
        key,
        cloneValue(item),
      ]),
    ) as T;
  }
  return value;
}
function writeAt(
  source: Record<string, any>,
  path: readonly NamePart[],
  value: unknown,
) {
  if (!path.length) return source;
  const next = cloneValue(source);
  let current = next as any;
  path.forEach((part, index) => {
    if (index === path.length - 1) {
      current[part] = value;
      return;
    }
    const nextPart = path[index + 1];
    if (current[part] == null)
      current[part] = typeof nextPart === "number" ? [] : {};
    current = current[part];
  });
  return next;
}
function mergeValues<T extends Record<string, any>>(
  source: T,
  patch: Partial<T>,
): T {
  const result = cloneValue(source) as Record<string, any>;
  for (const [key, value] of Object.entries(patch as Record<string, unknown>)) {
    result[key] =
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      result[key] &&
      typeof result[key] === "object" &&
      !Array.isArray(result[key])
        ? mergeValues(result[key], value as Record<string, unknown>)
        : cloneValue(value);
  }
  return result as T;
}

interface RegisteredField {
  path: NamePart[];
  rules?: FieldRule[];
  label?: string;
}

class FormController implements FormInstance {
  values: Record<string, any> = {};
  initialValues: Record<string, any> = {};
  initialized = false;
  onFinish?: (values: Record<string, any>) => void | Promise<void>;
  onValuesChange?: (
    changedValues: Record<string, unknown>,
    values: Record<string, any>,
  ) => void;
  validateMessages: Record<string, string> = {};
  listeners = new Set<() => void>();
  fields = new Map<string, RegisteredField>();
  errors = new Map<string, ReactNode[]>();

  initialize(initialValues?: Record<string, unknown>) {
    if (this.initialized) return;
    this.initialized = true;
    this.initialValues = cloneValue(initialValues ?? {});
    this.values = cloneValue(initialValues ?? {});
  }
  configure(
    onFinish: FormController["onFinish"],
    onValuesChange: FormController["onValuesChange"],
    validateMessages: Record<string, string> | undefined,
  ) {
    this.onFinish = onFinish;
    this.onValuesChange = onValuesChange;
    this.validateMessages = validateMessages ?? {};
  }
  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  notify() {
    this.listeners.forEach((listener) => listener());
  }
  getFieldsValue() {
    return cloneValue(this.values);
  }
  getFieldValue(name: NamePath) {
    return readAt(this.values, pathParts(name));
  }
  setFieldValue(name: NamePath, value: unknown) {
    const path = pathParts(name);
    this.values = writeAt(this.values, path, value);
    this.onValuesChange?.(
      writeAt({}, path, value) as Record<string, unknown>,
      this.getFieldsValue(),
    );
    this.notify();
  }
  setFieldsValue(values: Partial<Record<string, unknown>>) {
    this.values = mergeValues(this.values, values);
    this.onValuesChange?.(
      values as Record<string, unknown>,
      this.getFieldsValue(),
    );
    this.notify();
  }
  resetFields(names?: NamePath[]) {
    if (!names?.length) this.values = cloneValue(this.initialValues);
    else {
      for (const name of names) {
        const path = pathParts(name);
        this.values = writeAt(
          this.values,
          path,
          readAt(this.initialValues, path),
        );
      }
    }
    this.errors.clear();
    this.notify();
  }
  register(field: RegisteredField) {
    const key = pathKey(field.path);
    this.fields.set(key, field);
    return () => this.fields.delete(key);
  }
  validateField(field: RegisteredField) {
    const value = readAt(this.values, field.path);
    const errors: ReactNode[] = [];
    for (const rule of field.rules ?? []) {
      const empty = value == null || String(value).length === 0;
      if (
        rule.required &&
        (empty || (rule.whitespace && !String(value).trim()))
      ) {
        errors.push(
          rule.message ??
            this.validateMessages.required?.replace(
              "${label}",
              field.label ?? "",
            ) ??
            "此字段为必填项",
        );
      }
    }
    const key = pathKey(field.path);
    if (errors.length) this.errors.set(key, errors);
    else this.errors.delete(key);
    return errors;
  }
  validateAll() {
    const errors = new Map<string, ReactNode[]>();
    for (const field of this.fields.values()) {
      const fieldErrors = this.validateField(field);
      if (fieldErrors.length) errors.set(pathKey(field.path), fieldErrors);
    }
    return errors;
  }
  async validateFields() {
    const errors = this.validateAll();
    this.notify();
    if (errors.size) throw errors;
    return this.getFieldsValue();
  }
  submit() {
    void this.validateFields()
      .then((values) => this.onFinish?.(values))
      .catch(() => undefined);
  }
}

export function useForm<Values = Record<string, unknown>>(
  provided?: FormInstance<Values>,
): [FormInstance<Values>] {
  const local = useRef<FormController | null>(null);
  if (!local.current) local.current = new FormController();
  return [provided ?? (local.current as FormInstance<Values>)];
}

function useController(controller?: FormController) {
  const [, setVersion] = useState(0);
  useEffect(() => {
    if (!controller) return;
    const unsubscribe = controller.subscribe(() =>
      setVersion((version) => version + 1),
    );
    return () => unsubscribe();
  }, [controller]);
}

function FormRoot<Values = Record<string, any>>({
  name,
  disabled,
  requiredMark,
  validateMessages,
  initialValues,
  form,
  labelCol,
  wrapperCol,
  labelAlign,
  colon,
  layout = "horizontal",
  className = "",
  component,
  onFinish,
  onValuesChange,
  children,
  ...props
}: FormProps<Values>) {
  const { t } = useTranslation();
  const local = useRef<FormController | null>(null);
  if (!local.current) local.current = new FormController();
  const controller = (form as FormController | undefined) ?? local.current;
  controller.initialize(initialValues as Record<string, unknown> | undefined);
  controller.configure(
    onFinish as FormController["onFinish"],
    onValuesChange as FormController["onValuesChange"],
    {
      required: t("controls.required"),
      whitespace: t("controls.whitespace"),
      ...validateMessages,
    },
  );
  useController(controller);
  const context = {
    controller,
    layout: {
      name,
      disabled,
      requiredMark,
      labelCol,
      wrapperCol,
      labelAlign,
      colon,
      layout,
      validateMessages,
    },
    path: [],
  } satisfies FormContextValue;
  const content = (
    <FormContext.Provider value={context}>{children}</FormContext.Provider>
  );
  const formClass = `ny-ui-form ny-ui-form-${layout} ${className}`;
  return (
    <FormLayout.Provider value={context.layout}>
      <ConfigProvider componentDisabled={disabled}>
        {component === false ? (
          content
        ) : (
          <form
            {...props}
            name={name}
            className={formClass}
            onSubmit={(event) => {
              event.preventDefault();
              controller.submit();
            }}
          >
            {content}
          </form>
        )}
      </ConfigProvider>
    </FormLayout.Provider>
  );
}

function columnStyle(col?: Column): CSSProperties | undefined {
  if (!col) return;
  const flex =
    typeof col.flex === "string" &&
    /^\d+(?:\.\d+)?(?:px|rem|em|%)$/.test(col.flex)
      ? `0 0 ${col.flex}`
      : col.flex;
  return {
    flex:
      flex ??
      (col.span === undefined ? undefined : `0 0 ${(col.span / 24) * 100}%`),
    marginInlineStart: col.offset ? `${(col.offset / 24) * 100}%` : undefined,
  };
}

type ItemProps = LayoutProps & {
  label?: ReactNode;
  children?: ReactNode;
  name?: NamePath;
  rules?: FieldRule[];
  required?: boolean;
  hidden?: boolean;
  noStyle?: boolean;
  htmlFor?: string;
  tooltip?: ReactNode;
  help?: ReactNode;
  extra?: ReactNode;
  className?: string;
  style?: CSSProperties;
  validateStatus?: string;
  messageVariables?: Record<string, string>;
};

function Item({
  label,
  children,
  name,
  rules,
  required,
  hidden,
  noStyle,
  htmlFor,
  tooltip,
  help,
  extra,
  className = "",
  style,
  validateStatus,
  labelCol,
  wrapperCol,
  labelAlign,
  colon,
  layout,
  messageVariables,
}: ItemProps) {
  const context = useContext(FormContext);
  const defaults = context?.layout ?? {};
  const controller = context?.controller;
  const fallback = useId();
  const path = [...(context?.path ?? []), ...pathParts(name)];
  const field =
    name !== undefined && controller
      ? { path, rules, label: typeof label === "string" ? label : undefined }
      : undefined;
  useController(controller);
  useEffect(() => {
    if (!field || !controller) return;
    const unregister = controller.register(field);
    return () => {
      unregister();
    };
  }, [controller, pathKey(path), rules, label]);
  const value =
    controller && name !== undefined
      ? controller.getFieldValue(path)
      : undefined;
  const errors =
    controller && name !== undefined
      ? (controller.errors.get(pathKey(path)) ?? [])
      : [];
  const input = isValidElement(children)
    ? (children as ReactElement<Record<string, any>>)
    : undefined;
  const id =
    htmlFor ??
    (input?.props.id as string | undefined) ??
    [defaults.name, ...path].filter((part) => part !== undefined).join("_");
  const inputId = id || fallback;
  const invalid = validateStatus === "error" || errors.length > 0;
  const mandatory = required ?? rules?.some((rule) => rule.required) ?? false;
  const description =
    help ?? (errors.length ? <ErrorList errors={errors} /> : null);
  let child = children;
  if (input && !noStyle) {
    const bind: Record<string, unknown> = {};
    const nativeControl =
      typeof input.type === "string" &&
      [
        "input",
        "textarea",
        "select",
        "button",
        "output",
        "progress",
        "meter",
      ].includes(input.type);
    if (htmlFor ? nativeControl : label || name !== undefined)
      bind.id = inputId;
    if (invalid) bind["aria-invalid"] = true;
    if (mandatory) bind["aria-required"] = true;
    const desc = [
      input.props["aria-describedby"],
      description && `${inputId}-help`,
      extra && `${inputId}-extra`,
    ]
      .filter(Boolean)
      .join(" ");
    if (desc) bind["aria-describedby"] = desc;
    if (name !== undefined) {
      if (input.props.type === "checkbox" || input.props.type === "radio")
        bind.checked = Boolean(value);
      else if (value !== undefined) bind.value = value;
      bind.onChange = (eventOrValue: unknown) => {
        const next =
          eventOrValue &&
          typeof eventOrValue === "object" &&
          "target" in eventOrValue
            ? (
                eventOrValue as {
                  target: { type?: string; checked?: boolean; value?: unknown };
                }
              ).target.type === "checkbox" ||
              (eventOrValue as { target: { type?: string } }).target.type ===
                "radio"
              ? (eventOrValue as { target: { checked?: boolean } }).target
                  .checked
              : (eventOrValue as { target: { value?: unknown } }).target.value
            : eventOrValue;
        controller?.setFieldValue(path, next);
        input.props.onChange?.(eventOrValue);
      };
    }
    child = cloneElement(input, bind);
  }
  if (noStyle) return child;
  const itemLayout = layout ?? defaults.layout;
  const showMark = mandatory && defaults.requiredMark !== false;
  return (
    <div
      hidden={hidden}
      style={style}
      className={`ny-ui-form-item ny-ui-form-item-${itemLayout} ${invalid ? "ny-ui-form-item-has-error" : ""} ${className}`}
    >
      <div className="ny-ui-form-item-row">
        {label != null && (
          <div
            className="ny-ui-form-item-label"
            style={{
              ...columnStyle(labelCol ?? defaults.labelCol),
              textAlign: labelAlign ?? defaults.labelAlign,
            }}
          >
            <label
              htmlFor={inputId}
              className={showMark ? "ny-ui-form-item-required" : undefined}
              title={typeof tooltip === "string" ? tooltip : undefined}
            >
              {label}
              {(colon ?? defaults.colon) && <span aria-hidden="true">：</span>}
            </label>
          </div>
        )}
        <div
          className="ny-ui-form-item-control"
          style={columnStyle(wrapperCol ?? defaults.wrapperCol)}
        >
          <div className="ny-ui-form-item-control-input">
            <div className="ny-ui-form-item-control-input-content">{child}</div>
          </div>
          {description && (
            <div
              id={`${inputId}-help`}
              className={
                invalid
                  ? "ny-ui-form-item-explain-error"
                  : "ny-ui-form-item-explain"
              }
            >
              {description}
            </div>
          )}
          {extra && (
            <div id={`${inputId}-extra`} className="ny-ui-form-item-extra">
              {extra}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function List({
  name,
  children,
}: {
  name: NamePath;
  children: (
    fields: { key: number; name: number; isListField: boolean }[],
    operations: {
      add: (defaultValue?: unknown, index?: number) => void;
      remove: (index: number | number[]) => void;
      move: (from: number, to: number) => void;
    },
  ) => ReactNode;
}) {
  const context = useContext(FormContext);
  const controller = context?.controller;
  const path = [...(context?.path ?? []), ...pathParts(name)];
  useController(controller ?? new FormController());
  const keys = useRef<number[]>([]);
  const sequence = useRef(0);
  const list = (controller?.getFieldValue(path) as unknown[]) ?? [];
  while (keys.current.length < list.length)
    keys.current.push(sequence.current++);
  const fields = list.map((_, index) => ({
    key: keys.current[index]!,
    name: index,
    isListField: true,
  }));
  const operations = {
    add: (defaultValue?: unknown, index?: number) => {
      const next = [...list];
      const target = index == null ? next.length : index;
      next.splice(target, 0, defaultValue ?? "");
      keys.current.splice(target, 0, sequence.current++);
      controller?.setFieldValue(path, next);
    },
    remove: (index: number | number[]) => {
      const indexes = (Array.isArray(index) ? index : [index]).sort(
        (a, b) => b - a,
      );
      const next = [...list];
      indexes.forEach((item) => {
        next.splice(item, 1);
        keys.current.splice(item, 1);
      });
      controller?.setFieldValue(path, next);
    },
    move: (from: number, to: number) => {
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      const [key] = keys.current.splice(from, 1);
      keys.current.splice(to, 0, key!);
      controller?.setFieldValue(path, next);
    },
  };
  return (
    <FormContext.Provider value={{ ...(context as FormContextValue), path }}>
      {children(fields, operations)}
    </FormContext.Provider>
  );
}

function ErrorList({ errors = [] }: { errors?: ReactNode[] }) {
  return (
    <>
      {errors.map((error, index) => (
        <div key={index} role="alert">
          {error}
        </div>
      ))}
    </>
  );
}

function useFormInstance<V>() {
  return useContext(FormContext)?.controller as FormInstance<V>;
}
function useWatch(name: NamePath, form?: FormInstance) {
  const controller =
    (form as FormController | undefined) ?? useContext(FormContext)?.controller;
  useController(controller ?? new FormController());
  return controller?.getFieldValue(name);
}

export const Form = Object.assign(FormRoot, {
  Item,
  List,
  ErrorList,
  useForm,
  useFormInstance,
  useWatch,
});
