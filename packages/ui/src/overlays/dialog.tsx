import { ThemeHost } from "../theme.js";
import { useTranslation } from "../locale.js";
import { X } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ComponentProps,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Button } from "../display/index.js";

export const OverlayLayer = createContext(990);
type LocalDialogProps = {
  visible?: boolean;
  onClose?: (event?: React.SyntheticEvent) => void;
  afterOpenChange?: (open: boolean) => void;
  prefixCls?: string;
  mask?: boolean;
  maskClosable?: boolean;
  closable?: boolean | { "aria-label"?: string; closeIcon?: ReactNode };
  closeIcon?: ReactNode;
  focusTrap?: boolean;
  "aria-label"?: string;
  rootClassName?: string;
  className?: string;
  classNames?: Record<string, string | undefined>;
  styles?: Record<string, CSSProperties | undefined>;
  style?: CSSProperties;
  rootStyle?: CSSProperties;
  width?: number | string;
  height?: number | string;
  zIndex?: number;
  scrollLock?: boolean;
  getContainer?: boolean | HTMLElement | (() => HTMLElement);
  wrapClassName?: string;
  focusTriggerAfterClose?: boolean;
  panelRef?: React.Ref<HTMLDivElement>;
  destroyOnHidden?: boolean;
  title?: ReactNode;
  footer?: ReactNode;
  keyboard?: boolean;
  children?: ReactNode;
};
function LocalDialog({
  visible,
  onClose,
  afterOpenChange,
  prefixCls = "ny-ui-modal",
  mask = true,
  maskClosable = true,
  closable = true,
  closeIcon,
  focusTrap = !!mask,
  rootClassName,
  className,
  classNames,
  styles,
  style,
  rootStyle,
  width,
  height,
  zIndex,
  title,
  footer,
  keyboard = true,
  children,
  "aria-label": ariaLabel,
}: LocalDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(!!visible);
  if (visible) mounted.current = true;
  useEffect(() => {
    afterOpenChange?.(!!visible);
  }, [afterOpenChange, visible]);
  useLayoutEffect(() => {
    if (!visible || !focusTrap) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusables = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),a[href],[tabindex]:not([tabindex="-1"])',
        ),
      );
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0]!;
      const last = items[items.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    dialog.addEventListener("keydown", onKeyDown);
    requestAnimationFrame(() => {
      if (!dialog.contains(document.activeElement)) focusables()[0]?.focus();
    });
    return () => dialog.removeEventListener("keydown", onKeyDown);
  }, [focusTrap, visible]);
  if (!visible && !mounted.current) return null;
  const close = typeof closable === "object" ? closable : {};
  const mergedWrapperStyle = { ...styles?.wrapper, ...style };
  const {
    width: wrapperWidth,
    height: wrapperHeight,
    ...wrapperLayoutStyle
  } = mergedWrapperStyle;
  const panelStyle = {
    width: width ?? wrapperWidth,
    height: height ?? wrapperHeight,
    ...styles?.container,
  };
  return (
    <div
      hidden={!visible}
      className={[prefixCls, rootClassName, classNames?.root]
        .filter(Boolean)
        .join(" ")}
      style={{ zIndex, ...rootStyle }}
    >
      {mask && (
        <div
          className={`${prefixCls}-mask ${classNames?.mask ?? ""}`}
          style={styles?.mask}
          onClick={(event) => {
            if (maskClosable && event.target === event.currentTarget)
              onClose?.(event);
          }}
        />
      )}
      <div
        ref={dialogRef}
        role="dialog"
        aria-label={
          ariaLabel ?? (typeof title === "string" ? title : undefined)
        }
        aria-labelledby={
          title != null && typeof title !== "string" ? titleId : undefined
        }
        aria-modal={mask || undefined}
        tabIndex={-1}
        className={[`${prefixCls}-wrap`, className, classNames?.wrapper]
          .filter(Boolean)
          .join(" ")}
        style={wrapperLayoutStyle}
        onKeyDown={(event) => {
          if (keyboard && event.key === "Escape") {
            event.preventDefault();
            onClose?.(event);
          }
        }}
      >
        <section
          className={[`${prefixCls}-container`, classNames?.container]
            .filter(Boolean)
            .join(" ")}
          style={panelStyle}
        >
          {(title != null || closable !== false) && (
            <header
              className={[`${prefixCls}-header`, classNames?.header]
                .filter(Boolean)
                .join(" ")}
              style={styles?.header}
            >
              <div
                id={titleId}
                className={`${prefixCls}-title ${classNames?.title ?? ""}`}
                style={styles?.title}
              >
                {title}
              </div>
              {closable !== false && (
                <button
                  type="button"
                  className={`${prefixCls}-close ${classNames?.close ?? ""}`}
                  aria-label={close["aria-label"] ?? "关闭"}
                  onClick={(event) => onClose?.(event)}
                >
                  {close.closeIcon ?? closeIcon}
                </button>
              )}
            </header>
          )}
          <div
            className={`${prefixCls}-body ${classNames?.body ?? ""}`}
            style={styles?.body}
          >
            {children}
          </div>
          {footer != null && (
            <footer
              className={`${prefixCls}-footer ${classNames?.footer ?? ""}`}
              style={styles?.footer}
            >
              {footer}
            </footer>
          )}
        </section>
      </div>
    </div>
  );
}
type DialogProps = LocalDialogProps & {
  afterClose?: () => void;
};
type ActionButtonProps = ComponentProps<typeof Button>;
type ModalFooter =
  | ReactNode
  | ((
      buttons: ReactNode,
      actions: { OkBtn: ComponentType; CancelBtn: ComponentType },
    ) => ReactNode);
type Mask = boolean | { closable?: boolean };
export interface ModalProps extends Omit<
  DialogProps,
  "visible" | "mask" | "footer" | "onClose"
> {
  open?: boolean;
  onCancel?: DialogProps["onClose"];
  onOk?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  okText?: ReactNode;
  cancelText?: ReactNode;
  okButtonProps?: ActionButtonProps;
  cancelButtonProps?: ActionButtonProps;
  confirmLoading?: boolean;
  centered?: boolean;
  mask?: Mask;
  footer?: ModalFooter;
  /** 异步打开后直接卸载时返回最初的触发器。深链无触发器时传 null。 */
  unmountFocusTarget?: HTMLElement | null;
}

const FooterActions = createContext<{
  ok: ActionButtonProps;
  cancel: ActionButtonProps;
} | null>(null);
function OkBtn() {
  const actions = useContext(FooterActions)!;
  return <Button {...actions.ok} />;
}
function CancelBtn() {
  const actions = useContext(FooterActions)!;
  return <Button {...actions.cancel} />;
}

/** 仅供提交期间需要锁定所有退出方式的确认框使用。 */
export function pendingModalProps(pending: boolean) {
  return {
    confirmLoading: pending,
    cancelButtonProps: { disabled: pending },
    closable: !pending,
    mask: { closable: !pending },
    keyboard: !pending,
  } satisfies ModalProps;
}

// 直接卸载的弹层不会走 rc-dialog 的关闭动画和回焦逻辑。
// 父层的焦点管理可能先把焦点落到容器本身。若已落到具体控件，尊重该选择。
function useUnmountFocus(
  open: boolean | undefined,
  enabled: boolean,
  target?: HTMLElement | null,
) {
  useLayoutEffect(() => {
    if (!open || !enabled) return;
    const trigger = target === undefined ? document.activeElement : target;
    if (!(trigger instanceof HTMLElement) || trigger === document.body) return;
    return () => {
      queueMicrotask(() => {
        if (!trigger.isConnected) return;
        const doc = trigger.ownerDocument;
        const active = doc.activeElement;
        if (
          active === doc.body ||
          (active && active === trigger.closest('[role="dialog"]'))
        ) {
          trigger.focus({ preventScroll: true });
        }
      });
    };
  }, [open, enabled, target]);
}

// 自定义容器不使用底层组件的 body 滚动锁。每一层独立管理样式，
// 关闭其中一层不会移除外层的锁，也不改写宿主原有的内联样式。
function useThemeScrollLock(
  host: HTMLElement | null | undefined,
  locked: boolean,
) {
  useLayoutEffect(() => {
    const target =
      host === null
        ? null
        : (host ?? (typeof document === "undefined" ? null : document.body));
    if (!target || !locked) return;
    const doc = target.ownerDocument;
    const style = doc.createElement("style");
    style.textContent = "html body { overflow-y: hidden }";
    doc.head.appendChild(style);
    return () => style.remove();
  }, [host, locked]);
}

export function Modal({
  open,
  onCancel,
  onOk,
  okText,
  cancelText,
  okButtonProps,
  cancelButtonProps,
  confirmLoading,
  centered = true,
  mask = true,
  maskClosable,
  closable = true,
  footer,
  children,
  width = 520,
  wrapClassName,
  unmountFocusTarget,
  zIndex,
  ...props
}: ModalProps) {
  const { t } = useTranslation();
  const host = useContext(ThemeHost);
  useUnmountFocus(
    open,
    !!mask && props.focusTriggerAfterClose !== false,
    unmountFocusTarget,
  );
  const parent = useContext(OverlayLayer);
  const layer = zIndex ?? parent + 10;
  useThemeScrollLock(
    host,
    !!open &&
      !!mask &&
      props.scrollLock !== false &&
      props.getContainer === undefined,
  );
  if (host === null) return null;
  const actions = {
    ok: {
      type: "primary" as const,
      loading: confirmLoading,
      onClick: onOk,
      children: okText === undefined ? t("actions.confirm") : okText,
      ...okButtonProps,
    },
    cancel: {
      onClick: onCancel,
      children: cancelText === undefined ? t("actions.cancel") : cancelText,
      ...cancelButtonProps,
    },
  };
  const buttons = (
    <>
      <CancelBtn />
      <OkBtn />
    </>
  );
  const resolvedFooter =
    typeof footer === "function"
      ? footer(buttons, { OkBtn, CancelBtn })
      : footer === undefined
        ? buttons
        : footer;
  return (
    <OverlayLayer.Provider value={layer}>
      <LocalDialog
        getContainer={host ?? undefined}
        {...props}
        scrollLock={!!mask && props.scrollLock !== false}
        prefixCls="ny-ui-modal"
        width={width}
        zIndex={layer}
        visible={open}
        onClose={onCancel}
        mask={!!mask}
        maskClosable={
          maskClosable ??
          (typeof mask === "object" ? mask.closable !== false : true)
        }
        closable={
          closable === false
            ? false
            : {
                "aria-label": t("actions.close"),
                closeIcon: <X size={16} aria-hidden="true" />,
                ...(typeof closable === "object" ? closable : {}),
              }
        }
        closeIcon={<X size={16} aria-hidden="true" />}
        classNames={{
          ...props.classNames,
          wrapper: [
            props.classNames?.wrapper,
            wrapClassName,
            centered && "ny-ui-modal-centered",
          ]
            .filter(Boolean)
            .join(" "),
        }}
        footer={
          resolvedFooter && (
            <FooterActions.Provider value={actions}>
              {resolvedFooter}
            </FooterActions.Provider>
          )
        }
      >
        {children}
      </LocalDialog>
    </OverlayLayer.Provider>
  );
}

type DrawerSlot =
  | "root"
  | "body"
  | "header"
  | "footer"
  | "mask"
  | "wrapper"
  | "section"
  | "title"
  | "close"
  | "extra";
export interface DrawerProps {
  open?: boolean;
  onClose?: DialogProps["onClose"];
  afterOpenChange?: (open: boolean) => void;
  placement?: "left" | "right" | "bottom" | "top";
  size?: number | string;
  /** 左右抽屉默认占满可用高度。关闭 fillHeight 可恢复随内容增高。 */
  fillHeight?: boolean;
  destroyOnHidden?: boolean;
  closable?: DialogProps["closable"];
  /** 用文字替代关闭图标，回调仍是 onClose，不隐式提交表单。 */
  closeText?: string;
  mask?: Mask;
  title?: ReactNode;
  titleNote?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  extra?: ReactNode;
  rootClassName?: string;
  className?: string;
  style?: CSSProperties;
  styles?: Partial<Record<DrawerSlot, CSSProperties>>;
  classNames?: Partial<Record<DrawerSlot, string>>;
  "aria-label"?: string;
}
// 关闭后保持表单状态及内容更新，同时允许底层浮层退出键盘事件栈。
type DrawerSlots = Record<"heading" | "footer" | "body", ReactNode>;
const DrawerContent = createContext<DrawerSlots | null>(null);
function DrawerSlotContent({ slot }: { slot: keyof DrawerSlots }) {
  return useContext(DrawerContent)?.[slot];
}

export function Drawer({
  open,
  onClose,
  afterOpenChange,
  placement = "right",
  size = 480,
  fillHeight = true,
  destroyOnHidden,
  closable = true,
  closeText,
  mask = true,
  title,
  titleNote,
  children,
  footer,
  extra,
  rootClassName,
  className,
  style,
  styles,
  classNames,
  "aria-label": label,
}: DrawerProps) {
  const { t } = useTranslation();
  const host = useContext(ThemeHost);
  useUnmountFocus(open, !!mask);
  const layer = useContext(OverlayLayer) + 10;
  useThemeScrollLock(host, !!open && !!mask);
  if (host === null) return null;
  const extent = size === "large" ? 800 : size === "default" ? 480 : size;
  const horizontal = placement === "right" || placement === "left";
  const heading = title ?? label;
  const header = (
    <>
      <div className="ny-ui-drawer-heading">
        <div
          className="ny-ui-drawer-heading-main"
          title={typeof heading === "string" ? heading : undefined}
        >
          {heading}
        </div>
        {titleNote != null && (
          <span className="ny-ui-drawer-title-note">{titleNote}</span>
        )}
      </div>
      {extra && (
        <div
          className={"ny-ui-drawer-extra " + (classNames?.extra ?? "")}
          style={styles?.extra}
        >
          {extra}
        </div>
      )}
    </>
  );
  return (
    <DrawerContent.Provider value={{ heading: header, body: children, footer }}>
      <OverlayLayer.Provider value={layer}>
        <LocalDialog
          getContainer={host ?? undefined}
          visible={open}
          onClose={onClose}
          afterOpenChange={afterOpenChange}
          prefixCls="ny-ui-drawer"
          aria-label={
            typeof heading === "string"
              ? [heading, typeof titleNote === "string" ? titleNote : ""]
                  .filter(Boolean)
                  .join(" ")
              : label
          }
          zIndex={layer}
          mask={!!mask}
          maskClosable={
            typeof mask === "object" ? mask.closable !== false : !!mask
          }
          scrollLock={!!mask}
          focusTrap={!!mask}
          closable={
            closable === false
              ? false
              : {
                  "aria-label": closeText || t("actions.close"),
                  closeIcon: closeText || <X size={16} aria-hidden="true" />,
                  ...(typeof closable === "object" ? closable : {}),
                }
          }
          rootClassName={[
            "ny-ui-drawer-" + placement,
            horizontal && fillHeight && "ny-ui-drawer-fill",
            !mask && "ny-ui-drawer-nonmodal",
            rootClassName,
            classNames?.root,
          ]
            .filter(Boolean)
            .join(" ")}
          className={[
            "ny-ui-drawer-content-wrapper",
            className,
            classNames?.wrapper,
          ]
            .filter(Boolean)
            .join(" ")}
          style={{ ...styles?.wrapper, ...style }}
          width={horizontal ? extent : "100%"}
          height={horizontal ? undefined : extent}
          destroyOnHidden={destroyOnHidden}
          rootStyle={styles?.root}
          classNames={{
            ...classNames,
            close: [closeText && "ny-ui-drawer-close-text", classNames?.close]
              .filter(Boolean)
              .join(" "),
            container: classNames?.section,
            wrapper: undefined,
          }}
          styles={{ ...styles, wrapper: undefined, container: styles?.section }}
          title={<DrawerSlotContent slot="heading" />}
          footer={footer == null ? null : <DrawerSlotContent slot="footer" />}
        >
          <DrawerSlotContent slot="body" />
        </LocalDialog>
      </OverlayLayer.Provider>
    </DrawerContent.Provider>
  );
}
