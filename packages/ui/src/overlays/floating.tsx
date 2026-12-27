import { useTranslation } from "../locale.js";
import { createPortal } from "react-dom";
import {
  cloneElement,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type Key,
  type ReactElement,
  type ReactNode,
} from "react";
import { OverlayLayer } from "./dialog.js";
import { useControlsDisabled } from "../context.js";
import { Button } from "../display/index.js";
import type { ComponentProps } from "react";

type ActionType = "hover" | "focus" | "click";
type AlignType = Record<string, unknown>;
type TriggerRef = {
  nativeElement: HTMLElement | null;
  popupElement: HTMLElement | null;
};
type BuildInPlacements = Record<string, unknown>;

function LocalTrigger({
  children,
  popup,
  popupVisible,
  onOpenChange,
  action = "hover",
  disabled,
  afterOpenChange,
  popupClassName,
  popupStyle,
  zIndex,
  prefixCls,
  placement,
  getPopupContainer,
  arrow,
  triggerRef,
}: {
  children: ReactElement<React.HTMLAttributes<HTMLElement>>;
  popup: ReactNode;
  popupVisible: boolean;
  onOpenChange: (open: boolean) => void;
  action?: ActionType | ActionType[];
  disabled?: boolean;
  afterOpenChange?: (open: boolean) => void;
  popupClassName?: string;
  popupStyle?: CSSProperties;
  zIndex?: number;
  prefixCls?: string;
  placement?: Side;
  getPopupContainer?: (trigger: HTMLElement) => HTMLElement;
  arrow?: boolean;
  triggerRef: React.MutableRefObject<TriggerRef | null>;
}) {
  const nodeRef = useRef<HTMLElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const actions = Array.isArray(action) ? action : [action];
  const arrowStyle: CSSProperties = placement?.startsWith("bottom")
    ? { top: -4, left: "50%", marginInlineStart: -4 }
    : placement?.startsWith("left")
      ? { right: -4, top: "50%", marginBlockStart: -4 }
      : placement?.startsWith("right")
        ? { left: -4, top: "50%", marginBlockStart: -4 }
        : { bottom: -4, left: "50%", marginInlineStart: -4 };
  const childProps = children.props;
  const cancelClose = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => onOpenChange(false), 120);
  };
  const updatePosition = () => {
    const trigger = nodeRef.current;
    const popup = popupRef.current;
    if (!trigger || !popup) return;
    const rect = trigger.getBoundingClientRect();
    const popupRect = popup.getBoundingClientRect();
    const side = placement ?? "top";
    let top = rect.top - popupRect.height - 8;
    let left = rect.left + (rect.width - popupRect.width) / 2;
    if (side.startsWith("bottom")) top = rect.bottom + 8;
    if (side.startsWith("left")) {
      top = rect.top + (rect.height - popupRect.height) / 2;
      left = rect.left - popupRect.width - 8;
    }
    if (side.startsWith("right")) {
      top = rect.top + (rect.height - popupRect.height) / 2;
      left = rect.right + 8;
    }
    if (side.endsWith("Left")) left = rect.left;
    if (side.endsWith("Right")) left = rect.right - popupRect.width;
    setPosition({
      top: Math.max(
        8,
        Math.min(top, window.innerHeight - popupRect.height - 8),
      ),
      left: Math.max(
        8,
        Math.min(left, window.innerWidth - popupRect.width - 8),
      ),
    });
  };
  useLayoutEffect(() => {
    if (!popupVisible) return;
    const frame = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [popupVisible, placement]);
  useEffect(() => {
    triggerRef.current = {
      nativeElement: nodeRef.current,
      popupElement: popupRef.current,
    };
    afterOpenChange?.(popupVisible);
  }, [afterOpenChange, popupVisible, triggerRef]);
  const setRef = (node: HTMLElement | null) => {
    nodeRef.current = node;
    setAnchorElement(node);
    triggerRef.current = {
      nativeElement: node,
      popupElement: popupRef.current,
    };
  };
  const merged = {
    ref: setRef,
    onClick: (event: React.MouseEvent<HTMLElement>) => {
      childProps.onClick?.(event);
      if (!disabled && actions.includes("click") && !event.defaultPrevented)
        onOpenChange(!popupVisible);
    },
    onMouseEnter: (event: React.MouseEvent<HTMLElement>) => {
      childProps.onMouseEnter?.(event);
      if (!disabled && actions.includes("hover")) {
        cancelClose();
        onOpenChange(true);
      }
    },
    onMouseLeave: (event: React.MouseEvent<HTMLElement>) => {
      childProps.onMouseLeave?.(event);
      if (!disabled && actions.includes("hover")) scheduleClose();
    },
    onFocus: (event: React.FocusEvent<HTMLElement>) => {
      childProps.onFocus?.(event);
      if (!disabled && actions.includes("focus")) onOpenChange(true);
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      childProps.onBlur?.(event);
      if (!disabled && actions.includes("focus")) onOpenChange(false);
    },
  };
  return (
    <>
      {cloneElement(children, merged)}
      {popupVisible &&
        createPortal(
          <div
            ref={popupRef}
            className={[prefixCls, popupClassName].filter(Boolean).join(" ")}
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              zIndex,
              ...popupStyle,
            }}
            onMouseEnter={actions.includes("hover") ? cancelClose : undefined}
            onMouseLeave={actions.includes("hover") ? scheduleClose : undefined}
          >
            {arrow && (
              <span
                className={`${prefixCls}-arrow`}
                style={arrowStyle}
                aria-hidden="true"
              />
            )}
            {popup}
          </div>,
          getPopupContainer?.(anchorElement ?? document.body) ?? document.body,
        )}
    </>
  );
}

type Side =
  | "top"
  | "bottom"
  | "left"
  | "right"
  | "topLeft"
  | "topRight"
  | "bottomLeft"
  | "bottomRight";
const placements: BuildInPlacements = {};
for (const [name, points] of [
  ["top", ["bc", "tc"]],
  ["bottom", ["tc", "bc"]],
  ["left", ["cr", "cl"]],
  ["right", ["cl", "cr"]],
  ["topLeft", ["bl", "tl"]],
  ["topRight", ["br", "tr"]],
  ["bottomLeft", ["tl", "bl"]],
  ["bottomRight", ["tr", "br"]],
] as const)
  placements[name] = {
    points: [...points],
    // 间距计入浮层 padding，贴边平移时不再额外移出视口。
    offset: [0, 0],
    overflow: { adjustX: true, adjustY: true, shiftX: 8, shiftY: 8 },
  };

// A menu or interactive popup inside a modal must stay inside its focus boundary.
const nearestDialog = (target: HTMLElement) =>
  target.closest<HTMLElement>('[role="dialog"],.ny-theme') ??
  target.ownerDocument.body;

type Slot = "root" | "container" | "title" | "content" | "body";
interface FloatingProps {
  children?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ActionType | ActionType[];
  placement?: Side;
  align?: AlignType;
  arrow?: boolean;
  disabled?: boolean;
  fresh?: boolean;
  destroyOnHidden?: boolean;
  getPopupContainer?: (trigger: HTMLElement) => HTMLElement;
  overlayStyle?: CSSProperties;
  zIndex?: number;
  styles?: Partial<Record<Slot, CSSProperties>>;
  classNames?: Partial<Record<Slot, string>>;
}
interface SurfaceProps extends FloatingProps {
  kind: "tooltip" | "popover" | "popconfirm" | "dropdown";
  popup: ReactNode;
  popupAriaLabel?: string;
}
function Surface({
  kind,
  popup,
  children,
  open,
  onOpenChange,
  trigger = "hover",
  placement = "top",
  align,
  arrow = false,
  disabled,
  fresh,
  destroyOnHidden,
  getPopupContainer,
  overlayStyle,
  zIndex,
  styles,
  classNames,
  popupAriaLabel,
}: SurfaceProps) {
  const { t } = useTranslation();
  const parent = useContext(OverlayLayer);
  const [internal, setInternal] = useState(false);
  const active = !disabled && (open ?? internal);
  const id = useId();
  useEffect(() => {
    if (disabled) setInternal(false);
  }, [disabled]);
  const setOpen = (value: boolean) => {
    if (open === undefined) setInternal(value);
    onOpenChange?.(value);
  };
  const triggerRef = useRef<TriggerRef>(null);
  const keyboardMenu = useRef(false);
  const closeRef = useRef(setOpen);
  closeRef.current = setOpen;
  useEffect(() => {
    if (!active) return;
    const close = (event: KeyboardEvent) => {
      const triggerElement = triggerRef.current?.nativeElement;
      const popupElement = triggerRef.current?.popupElement;
      if (
        event.key !== "Escape" ||
        !(event.target instanceof Node) ||
        !(
          triggerElement?.contains(event.target) ||
          popupElement?.contains(event.target)
        )
      )
        return;
      // 由最内层浮层消费 Escape，避免关闭其所属对话框。
      if (
        event.target instanceof Element &&
        popupElement?.contains(event.target) &&
        event.target.closest("[data-ny-floating]")?.id !== id
      )
        return;
      event.preventDefault();
      event.stopPropagation();
      closeRef.current(false);
      if (kind === "dropdown") triggerElement?.focus({ preventScroll: true });
    };
    document.addEventListener("keydown", close, true);
    return () => document.removeEventListener("keydown", close, true);
  }, [active, id, kind]);
  const focusMenu = () => {
    const first = triggerRef.current?.popupElement?.querySelector<HTMLElement>(
      '[role="menuitem"]:not([aria-disabled="true"])',
    );
    first?.focus();
  };
  const prefix = kind === "popconfirm" ? "ny-ui-popover" : "ny-ui-" + kind;
  const node = isValidElement(children) ? (
    (children as ReactElement<React.HTMLAttributes<HTMLElement>>)
  ) : (
    <span>{children}</span>
  );
  const anchor = cloneElement(
    node,
    kind === "tooltip"
      ? { "aria-describedby": active ? id : node.props["aria-describedby"] }
      : {
          "aria-expanded": active,
          "aria-controls": active ? id : undefined,
          ...(kind === "dropdown"
            ? {
                "aria-haspopup": "menu" as const,
                onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
                  node.props.onKeyDown?.(event);
                  if (
                    disabled ||
                    event.defaultPrevented ||
                    !["ArrowDown", "Enter", " "].includes(event.key)
                  )
                    return;
                  event.preventDefault();
                  if (active) focusMenu();
                  else {
                    keyboardMenu.current = true;
                    setOpen(true);
                  }
                },
              }
            : {}),
        },
  );
  return (
    <LocalTrigger
      triggerRef={triggerRef}
      afterOpenChange={(visible) => {
        if (visible && keyboardMenu.current) focusMenu();
        keyboardMenu.current = false;
      }}
      action={disabled ? [] : trigger}
      disabled={disabled}
      popupVisible={active}
      onOpenChange={setOpen}
      prefixCls={prefix}
      placement={placement}
      getPopupContainer={getPopupContainer ?? nearestDialog}
      arrow={arrow}
      zIndex={zIndex ?? parent + 65}
      popupStyle={{ ...overlayStyle, ...styles?.root }}
      popupClassName={[
        classNames?.root,
        kind === "popconfirm" ? "ny-ui-popconfirm" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      popup={
        <div
          id={id}
          data-ny-floating=""
          hidden={!active}
          role={
            kind === "tooltip"
              ? "tooltip"
              : kind === "popconfirm"
                ? "alertdialog"
                : kind === "popover"
                  ? "group"
                  : undefined
          }
          aria-label={
            kind === "popconfirm" ? t("controls.confirmAction") : popupAriaLabel
          }
          className={prefix + "-container " + (classNames?.container ?? "")}
          style={styles?.container}
        >
          {popup}
        </div>
      }
    >
      {anchor}
    </LocalTrigger>
  );
}

export function Tooltip({
  title,
  children,
  ...props
}: FloatingProps & { title?: ReactNode }) {
  const noTitle = title === undefined || title === null || title === "";
  return (
    <Surface
      {...props}
      disabled={props.disabled || noTitle}
      kind="tooltip"
      popup={title}
    >
      {children}
    </Surface>
  );
}

export function Popover({
  title,
  content,
  children,
  ...props
}: FloatingProps & {
  title?: ReactNode;
  content?: ReactNode | (() => ReactNode);
}) {
  return (
    <Surface
      {...props}
      kind="popover"
      popupAriaLabel={typeof title === "string" ? title : undefined}
      popup={
        <>
          {title && (
            <div
              className={
                "ny-ui-popover-title " + (props.classNames?.title ?? "")
              }
              style={props.styles?.title}
            >
              {title}
            </div>
          )}
          <div
            className={
              "ny-ui-popover-inner-content " + (props.classNames?.content ?? "")
            }
            style={props.styles?.content}
          >
            {typeof content === "function" ? content() : content}
          </div>
        </>
      }
    >
      {children}
    </Surface>
  );
}

interface PopconfirmProps extends FloatingProps {
  title: ReactNode;
  description?: ReactNode;
  okText?: ReactNode;
  cancelText?: ReactNode;
  onConfirm?: (event: React.MouseEvent<HTMLButtonElement>) => unknown;
  onCancel?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  cancelButtonProps?: ComponentProps<typeof Button>;
  okButtonProps?: ComponentProps<typeof Button>;
}
export function Popconfirm({
  title,
  description,
  okText,
  cancelText,
  open,
  onOpenChange,
  onConfirm,
  onCancel,
  okButtonProps,
  cancelButtonProps,
  children,
  ...props
}: PopconfirmProps) {
  const { t } = useTranslation();
  const inheritedDisabled = useControlsDisabled();
  const disabled = props.disabled ?? inheritedDisabled;
  const [internal, setInternal] = useState(false);
  const [pending, setPending] = useState(false);
  const lock = useRef(false);
  const setOpen = (next: boolean) => {
    if (lock.current) return;
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  const confirm = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (lock.current || disabled) return;
    const result = onConfirm?.(event);
    if (result && typeof result === "object" && "then" in result) {
      lock.current = true;
      setPending(true);
      Promise.resolve(result).then(
        () => {
          lock.current = false;
          setPending(false);
          setOpen(false);
        },
        () => {
          lock.current = false;
          setPending(false);
        },
      );
    } else setOpen(false);
  };
  return (
    <Surface
      {...props}
      disabled={disabled}
      open={open ?? internal}
      onOpenChange={setOpen}
      trigger="click"
      kind="popconfirm"
      popup={
        <>
          <div className="ny-ui-popover-title">{title}</div>
          {description && (
            <div className="ny-ui-popover-inner-content">{description}</div>
          )}
          <div className="ny-ui-popconfirm-buttons">
            <Button
              size="small"
              disabled={pending}
              {...cancelButtonProps}
              onClick={(e) => {
                onCancel?.(e);
                setOpen(false);
              }}
            >
              {cancelText === undefined ? t("actions.cancel") : cancelText}
            </Button>
            <Button
              size="small"
              type="primary"
              {...okButtonProps}
              loading={pending || okButtonProps?.loading}
              onClick={confirm}
            >
              {okText === undefined ? t("actions.confirm") : okText}
            </Button>
          </div>
        </>
      }
    >
      {children}
    </Surface>
  );
}

type MenuClick = (event: {
  key: string;
  domEvent: React.MouseEvent<HTMLButtonElement>;
}) => void;
interface MenuEntry {
  key: string;
  label?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  children?: (MenuEntry | null)[];
  type?: "group" | "item" | "submenu" | "divider";
  onClick?: MenuClick;
}
export interface MenuProps {
  items?: (MenuEntry | { type: "divider"; key?: Key } | null)[];
  prefixCls?: string;
  className?: string;
  direction?: "ltr" | "rtl";
  selectable?: boolean;
  mode?: "vertical" | "horizontal";
  selectedKeys?: string[];
  onClick?: MenuClick;
}
function renderMenuItems(
  items: MenuProps["items"],
  onClick?: MenuClick,
  selectedKeys: readonly string[] = [],
): ReactNode {
  return items?.map((item, index) => {
    if (!item) return null;
    if (item.type === "divider")
      return (
        <li
          key={String(item.key ?? `divider-${index}`)}
          role="separator"
          className="ny-ui-menu-item-divider"
        />
      );
    const children = item.children;
    if (item.type === "group")
      return (
        <li
          key={String(item.key)}
          role="group"
          className="ny-ui-menu-item-group"
        >
          <div className="ny-ui-menu-item-group-title">{item.label}</div>
          <ul>{renderMenuItems(children, onClick, selectedKeys)}</ul>
        </li>
      );
    if (children?.length)
      return (
        <MenuSubmenu
          key={String(item.key)}
          item={item}
          selectedKeys={selectedKeys}
          onClick={onClick}
        />
      );
    const selected = selectedKeys.includes(String(item.key));
    const firstEnabledIndex = items?.findIndex(
      (candidate) =>
        candidate &&
        candidate.type !== "divider" &&
        candidate.type !== "group" &&
        !candidate.disabled,
    );
    return (
      <li
        key={String(item.key)}
        className={item.danger ? "ny-ui-menu-danger" : undefined}
      >
        <button
          type="button"
          role="menuitem"
          tabIndex={
            selected || (!selectedKeys.length && index === firstEnabledIndex)
              ? 0
              : -1
          }
          disabled={item.disabled}
          aria-disabled={item.disabled || undefined}
          aria-current={selected ? "page" : undefined}
          className={selected ? "ny-ui-menu-item-selected" : undefined}
          onClick={(event) => {
            if (item.disabled) return;
            const payload = { key: String(item.key), domEvent: event };
            item.onClick?.(payload);
            onClick?.(payload);
          }}
        >
          {item.icon && (
            <span aria-hidden="true" className="ny-ui-menu-icon">
              {item.icon}
            </span>
          )}
          <span className="ny-ui-menu-title-content">{item.label}</span>
        </button>
        {children && (
          <ul>{renderMenuItems(children, onClick, selectedKeys)}</ul>
        )}
      </li>
    );
  });
}
function MenuSubmenu({
  item,
  selectedKeys,
  onClick,
}: {
  item: MenuEntry;
  selectedKeys: readonly string[];
  onClick?: MenuClick;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const submenuRef = useRef<HTMLUListElement>(null);
  const selected = selectedKeys.includes(String(item.key));
  useEffect(() => {
    if (!open) return;
    window.setTimeout(() =>
      submenuRef.current
        ?.querySelector<HTMLButtonElement>(
          'button[role="menuitem"]:not(:disabled)',
        )
        ?.focus(),
    );
  }, [open]);
  return (
    <li
      className={`ny-ui-menu-submenu ${item.danger ? "ny-ui-menu-danger" : ""}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        role="menuitem"
        tabIndex={-1}
        disabled={item.disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-current={selected ? "page" : undefined}
        className={selected ? "ny-ui-menu-item-selected" : undefined}
        onKeyDown={(event) => {
          if (
            event.key === "ArrowRight" ||
            event.key === "Enter" ||
            event.key === " "
          ) {
            event.preventDefault();
            setOpen(true);
            window.setTimeout(() =>
              submenuRef.current
                ?.querySelector<HTMLButtonElement>(
                  'button[role="menuitem"]:not(:disabled)',
                )
                ?.focus(),
            );
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            setOpen(false);
            buttonRef.current?.focus();
          }
        }}
      >
        {item.icon && (
          <span aria-hidden="true" className="ny-ui-menu-icon">
            {item.icon}
          </span>
        )}
        <span className="ny-ui-menu-title-content">{item.label}</span>
        <span aria-hidden="true">›</span>
      </button>
      <ul
        ref={submenuRef}
        role="menu"
        hidden={!open}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            setOpen(false);
            buttonRef.current?.focus();
          }
        }}
      >
        {renderMenuItems(item.children, onClick, selectedKeys)}
      </ul>
    </li>
  );
}
export function Menu({
  items,
  prefixCls = "ny-ui-menu",
  className,
  selectedKeys = [],
  onClick,
}: MenuProps) {
  const onKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        'button[role="menuitem"]:not(:disabled)',
      ),
    ).filter((item) => item.closest("ul") === event.currentTarget);
    if (!items.length) return;
    event.preventDefault();
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? items.length - 1
          : (current + (event.key === "ArrowDown" ? 1 : -1) + items.length) %
            items.length;
    items[next]?.focus();
  };
  return (
    <ul
      role="menu"
      className={[prefixCls, className].filter(Boolean).join(" ")}
      onKeyDown={onKeyDown}
    >
      {renderMenuItems(items, onClick, selectedKeys)}
    </ul>
  );
}
export function Dropdown({
  menu,
  open,
  onOpenChange,
  children,
  ...props
}: FloatingProps & { menu: MenuProps }) {
  const inheritedDisabled = useControlsDisabled();
  const disabled = props.disabled ?? inheritedDisabled;
  const [internal, setInternal] = useState(false);
  const setOpen = (next: boolean) => {
    if (open === undefined) setInternal(next);
    onOpenChange?.(next);
  };
  return (
    <Surface
      {...props}
      disabled={disabled}
      kind="dropdown"
      placement={props.placement ?? "bottomLeft"}
      open={open ?? internal}
      onOpenChange={setOpen}
      popup={
        <Menu
          prefixCls="ny-ui-dropdown-menu"
          selectable={false}
          {...menu}
          onClick={(e) => {
            menu.onClick?.(e);
            setOpen(false);
          }}
        />
      }
    >
      {children}
    </Surface>
  );
}

export function FloatButton({
  tooltip,
  shape = "circle",
  icon,
  content,
  className,
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "content"> & {
  tooltip?: { title?: ReactNode };
  shape?: "circle" | "square";
  icon?: ReactNode;
  content?: ReactNode;
}) {
  return (
    <Tooltip title={tooltip?.title}>
      <button
        type="button"
        {...props}
        className={["ny-ui-float-btn", "ny-ui-float-btn-" + shape, className]
          .filter(Boolean)
          .join(" ")}
      >
        {icon}
        {content}
      </button>
    </Tooltip>
  );
}
