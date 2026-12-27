import { useTranslation } from "../locale.js";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  FlipHorizontal,
  FlipVertical,
  RotateCcw,
  RotateCw,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type KeyboardEventHandler,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";

type TabItem = {
  key: string;
  label: ReactNode;
  children?: ReactNode;
  disabled?: boolean;
  forceRender?: boolean;
};
function isTabsExtra(
  value: unknown,
): value is { left?: ReactNode; right?: ReactNode } {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !isValidElement(value) &&
    ("left" in value || "right" in value)
  );
}
export interface TabsProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  items?: TabItem[];
  activeKey?: string;
  defaultActiveKey?: string;
  onChange?: (key: string) => void;
  onTabClick?: (
    key: string,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => void;
  tabBarExtraContent?: ReactNode | { left?: ReactNode; right?: ReactNode };
  variant?: "line" | "pill";
  size?: "small" | "middle" | "large";
  tabPlacement?: "top" | "start" | "bottom" | "end";
}

export function Tabs({
  variant = "line",
  size = "middle",
  tabPlacement = "top",
  className,
  items = [],
  activeKey,
  defaultActiveKey,
  onChange,
  onTabClick,
  tabBarExtraContent,
  ...props
}: TabsProps) {
  const first =
    items.find((item) => !item.disabled)?.key ?? items[0]?.key ?? "";
  const [internal, setInternal] = useState(defaultActiveKey ?? first);
  const current = activeKey ?? internal;
  const currentIndex = Math.max(
    0,
    items.findIndex((item) => item.key === current),
  );
  const position =
    tabPlacement === "start"
      ? "left"
      : tabPlacement === "end"
        ? "right"
        : tabPlacement;
  const select = (key: string) => {
    if (activeKey === undefined) setInternal(key);
    onChange?.(key);
  };
  const move = (
    index: number,
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    const enabled = items.filter((item) => !item.disabled);
    if (!enabled.length) return;
    const next =
      enabled[
        (enabled.findIndex((item) => item.key === current) +
          index +
          enabled.length) %
          enabled.length
      ];
    if (!next) return;
    event.preventDefault();
    select(next.key);
    document.getElementById(`ny-tab-${next.key}`)?.focus();
  };
  const moveTo = (
    target: "first" | "last",
    event: React.KeyboardEvent<HTMLButtonElement>,
  ) => {
    const enabled = items.filter((item) => !item.disabled);
    const next = target === "first" ? enabled[0] : enabled[enabled.length - 1];
    if (!next) return;
    event.preventDefault();
    select(next.key);
    document.getElementById(`ny-tab-${next.key}`)?.focus();
  };
  return (
    <div
      {...props}
      className={[
        "ny-ui-tabs",
        `ny-ui-tabs-${position}`,
        `ny-ui-tabs-${size}`,
        variant === "pill" && "ny-ui-tabs-pill",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        className="ny-ui-tabs-nav"
        role="tablist"
        aria-label={props["aria-label"]}
      >
        <div className="ny-ui-tabs-nav-wrap">
          <div className="ny-ui-tabs-nav-list">
            {items.map((item) => {
              const selected = item.key === current;
              const tabId = `ny-tab-${item.key}`;
              return (
                <div
                  key={item.key}
                  className={[
                    "ny-ui-tabs-tab",
                    selected && "ny-ui-tabs-tab-active",
                    item.disabled && "ny-ui-tabs-tab-disabled",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <button
                    id={tabId}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-controls={`${tabId}-panel`}
                    tabIndex={selected ? 0 : -1}
                    disabled={item.disabled}
                    className="ny-ui-tabs-tab-btn"
                    onClick={(event) => {
                      onTabClick?.(item.key, event);
                      select(item.key);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Home") return moveTo("first", event);
                      if (event.key === "End") return moveTo("last", event);
                      const forward =
                        position === "left" || position === "right"
                          ? event.key === "ArrowDown"
                          : event.key === "ArrowRight";
                      const backward =
                        position === "left" || position === "right"
                          ? event.key === "ArrowUp"
                          : event.key === "ArrowLeft";
                      if (forward) move(1, event);
                      if (backward) move(-1, event);
                    }}
                  >
                    {item.label}
                  </button>
                </div>
              );
            })}
            <span className="ny-ui-tabs-ink-bar" aria-hidden="true" />
          </div>
          {tabBarExtraContent &&
            (isTabsExtra(tabBarExtraContent) ? (
              <>
                {tabBarExtraContent.left}
                {tabBarExtraContent.right}
              </>
            ) : (
              tabBarExtraContent
            ))}
        </div>
      </div>
      <div className="ny-ui-tabs-content-holder">
        <div className="ny-ui-tabs-content">
          {items.map((item) => {
            const selected = item.key === current;
            if (!selected && !item.forceRender) return null;
            const tabId = `ny-tab-${item.key}`;
            return (
              <div
                key={item.key}
                id={`${tabId}-panel`}
                role="tabpanel"
                aria-labelledby={tabId}
                hidden={!selected}
                className="ny-ui-tabs-tabpane"
              >
                {item.children}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

type CollapseItem = {
  key: string;
  label: ReactNode;
  children?: ReactNode;
  disabled?: boolean;
};
export interface CollapseProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  items?: CollapseItem[];
  activeKey?: string | string[];
  defaultActiveKey?: string | string[];
  accordion?: boolean;
  onChange?: (keys: string[]) => void;
  size?: "small" | "middle" | "large";
  ghost?: boolean;
}
export function Collapse({
  size = "middle",
  ghost,
  onChange,
  className,
  items = [],
  activeKey,
  defaultActiveKey = [],
  accordion,
  ...props
}: CollapseProps) {
  const initial = Array.isArray(defaultActiveKey)
    ? defaultActiveKey
    : [defaultActiveKey];
  const [internal, setInternal] = useState(initial);
  const current =
    activeKey === undefined
      ? internal
      : Array.isArray(activeKey)
        ? activeKey
        : [activeKey];
  const toggle = (key: string) => {
    const next = current.includes(key)
      ? current.filter((item) => item !== key)
      : accordion
        ? [key]
        : [...current, key];
    if (activeKey === undefined) setInternal(next);
    onChange?.(next);
  };
  return (
    <div
      {...props}
      className={[
        "ny-ui-collapse",
        `ny-ui-collapse-${size}`,
        ghost && "ny-ui-collapse-ghost",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {items.map((item) => {
        const open = current.includes(item.key);
        const id = `ny-collapse-${item.key}`;
        return (
          <div
            key={item.key}
            className={[
              "ny-ui-collapse-item",
              open && "ny-ui-collapse-item-active",
              item.disabled && "ny-ui-collapse-item-disabled",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <button
              type="button"
              className="ny-ui-collapse-header"
              disabled={item.disabled}
              aria-expanded={open}
              aria-controls={`${id}-panel`}
              onClick={() => toggle(item.key)}
            >
              <ChevronRight
                className="ny-ui-collapse-expand-icon"
                size={14}
                aria-hidden="true"
              />
              <span className="ny-ui-collapse-title">{item.label}</span>
            </button>
            <div
              id={`${id}-panel`}
              role="region"
              hidden={!open}
              className="ny-ui-collapse-body"
            >
              {item.children}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface PreviewSettings {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterOpenChange?: (open: boolean) => void;
  maskClosable?: boolean;
  movable?: boolean;
  wheel?: boolean;
  scaleStep?: number;
  minScale?: number;
  maxScale?: number;
  zIndex?: number;
}
export interface ImageProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "placeholder" | "onClick" | "onKeyDown"
> {
  alt: string;
  fallback?: string;
  placeholder?: ReactNode;
  rootClassName?: string;
  preview?: boolean | (PreviewSettings & { src?: string; alt?: string });
  onClick?: MouseEventHandler<HTMLDivElement>;
  onKeyDown?: KeyboardEventHandler<HTMLDivElement>;
}
export interface ImageGroupProps {
  children?: ReactNode;
  preview?:
    | boolean
    | (PreviewSettings & {
        current?: number;
        onChange?: (current: number, previous: number) => void;
      });
}
type ImageRecord = { id: string; src?: string; alt: string };
type PreviewContextValue = {
  register: (record: ImageRecord) => void;
  unregister: (id: string) => void;
  open: (id: string) => void;
};
const PreviewContext = createContext<PreviewContextValue | null>(null);

function PreviewLayer({
  images,
  index,
  settings,
  onClose,
  onIndex,
}: {
  images: ImageRecord[];
  index: number;
  settings?: PreviewSettings;
  onClose: () => void;
  onIndex: (index: number) => void;
}) {
  const { t } = useTranslation();
  const [scale, setScale] = useState(1);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const [rotation, setRotation] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const min = settings?.minScale ?? 1;
  const max = settings?.maxScale ?? 3;
  const step = settings?.scaleStep ?? 0.5;
  const image = images[index];
  useEffect(() => {
    setScale(1);
    setFlipX(false);
    setFlipY(false);
    setRotation(0);
  }, [index, image?.src]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowRight" && images.length > 1) {
        onIndex((index + 1) % images.length);
      } else if (event.key === "ArrowLeft" && images.length > 1) {
        onIndex((index - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [images.length, index, onClose, onIndex]);
  useEffect(() => {
    closeRef.current?.focus();
  }, []);
  if (!image) return null;
  return (
    <div
      className="ny-ui-image-preview"
      role="dialog"
      aria-label={t("controls.imagePreview")}
      style={{ zIndex: settings?.zIndex }}
    >
      <div
        className="ny-ui-image-preview-mask"
        onClick={() => settings?.maskClosable !== false && onClose()}
      />
      <div className="ny-ui-image-preview-body">
        <button
          type="button"
          ref={closeRef}
          className="ny-ui-image-preview-close"
          aria-label={t("controls.closePreview")}
          onClick={onClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
        {images.length > 1 && (
          <>
            <button
              type="button"
              className="ny-ui-image-preview-switch ny-ui-image-preview-switch-prev"
              aria-label={t("controls.imagePrevious")}
              onClick={() =>
                onIndex((index - 1 + images.length) % images.length)
              }
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="ny-ui-image-preview-switch ny-ui-image-preview-switch-next"
              aria-label={t("controls.imageNext")}
              onClick={() => onIndex((index + 1) % images.length)}
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
          </>
        )}
        <img
          className="ny-ui-image-preview-img"
          src={image.src}
          alt={image.alt}
          style={{
            transform: `rotate(${rotation}deg) scale(${scale}) scaleX(${flipX ? -1 : 1}) scaleY(${flipY ? -1 : 1})`,
          }}
        />
        <div className="ny-ui-image-preview-actions">
          <button
            type="button"
            aria-label={t("controls.flipHorizontal")}
            onClick={() => setFlipX((value) => !value)}
          >
            <FlipHorizontal size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t("controls.flipVertical")}
            onClick={() => setFlipY((value) => !value)}
          >
            <FlipVertical size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t("controls.rotateLeft")}
            onClick={() => setRotation((value) => value - 90)}
          >
            <RotateCcw size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t("controls.rotateRight")}
            onClick={() => setRotation((value) => value + 90)}
          >
            <RotateCw size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t("controls.zoomOut")}
            disabled={scale <= min}
            onClick={() => setScale((value) => Math.max(min, value - step))}
          >
            <ZoomOut size={20} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t("controls.zoomIn")}
            disabled={scale >= max}
            onClick={() => setScale((value) => Math.min(max, value + step))}
          >
            <ZoomIn size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Image({
  preview,
  alt,
  src,
  fallback,
  placeholder,
  rootClassName,
  onClick,
  onKeyDown,
  ...props
}: ImageProps) {
  const id = useId();
  const group = useContext(PreviewContext);
  const [localOpen, setLocalOpen] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const settings = typeof preview === "object" ? preview : undefined;
  const enabled = preview !== false;
  useLayoutEffect(() => {
    if (group) group.register({ id, src, alt });
    return () => group?.unregister(id);
  }, [group, id, src, alt]);
  const open = settings?.open ?? localOpen;
  const setOpen = (value: boolean) => {
    if (value) restoreFocus.current = true;
    if (settings?.open === undefined) setLocalOpen(value);
    settings?.onOpenChange?.(value);
    settings?.afterOpenChange?.(value);
  };
  useEffect(() => {
    if (!open && restoreFocus.current) {
      restoreFocus.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);
  const activate = (event: React.MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented && enabled)
      group ? group.open(id) : setOpen(true);
  };
  const keyDown: KeyboardEventHandler<HTMLDivElement> = (event) => {
    onKeyDown?.(event);
    if (
      !event.defaultPrevented &&
      enabled &&
      (event.key === "Enter" || event.key === " ")
    ) {
      event.preventDefault();
      group ? group.open(id) : setOpen(true);
    }
  };
  return (
    <>
      <div
        ref={triggerRef}
        className={[
          "ny-ui-image",
          enabled && "ny-ui-image-clickable",
          rootClassName,
        ]
          .filter(Boolean)
          .join(" ")}
        role={enabled ? "button" : undefined}
        tabIndex={enabled ? 0 : undefined}
        aria-label={enabled ? alt : undefined}
        onClick={activate}
        onKeyDown={keyDown}
      >
        {placeholder && !src && (
          <span className="ny-ui-image-placeholder">{placeholder}</span>
        )}
        <img
          className="ny-ui-image-img"
          {...props}
          src={src || fallback}
          alt={alt}
        />
      </div>
      {!group &&
        enabled &&
        open &&
        (typeof document === "undefined" ? (
          <PreviewLayer
            images={[
              { id, src: settings?.src ?? src, alt: settings?.alt ?? alt },
            ]}
            index={0}
            settings={settings}
            onClose={() => setOpen(false)}
            onIndex={() => {}}
          />
        ) : (
          createPortal(
            <PreviewLayer
              images={[
                { id, src: settings?.src ?? src, alt: settings?.alt ?? alt },
              ]}
              index={0}
              settings={settings}
              onClose={() => setOpen(false)}
              onIndex={() => {}}
            />,
            document.body,
          )
        ))}
    </>
  );
}

function PreviewGroup({ preview, children }: ImageGroupProps) {
  const [images, setImages] = useState<ImageRecord[]>([]);
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const [active, setActive] = useState<number | null>(null);
  const settings = typeof preview === "object" ? preview : undefined;
  const register = useCallback(
    (record: ImageRecord) =>
      setImages((current) =>
        current.some((item) => item.id === record.id)
          ? current.map((item) => (item.id === record.id ? record : item))
          : [...current, record],
      ),
    [],
  );
  const unregister = useCallback(
    (id: string) =>
      setImages((current) => current.filter((item) => item.id !== id)),
    [],
  );
  const open = useCallback(
    (id: string) => {
      const index = imagesRef.current.findIndex((item) => item.id === id);
      if (index >= 0) {
        setActive(settings?.current ?? index);
        settings?.onOpenChange?.(true);
        settings?.afterOpenChange?.(true);
      }
    },
    [settings],
  );
  const close = () => {
    setActive(null);
    settings?.onOpenChange?.(false);
    settings?.afterOpenChange?.(false);
  };
  const change = (next: number) => {
    const previous = active ?? 0;
    setActive(next);
    settings?.onChange?.(next, previous);
  };
  const value = useMemo(
    () => ({ register, unregister, open }),
    [register, unregister, open],
  );
  const layer =
    active !== null && preview !== false ? (
      <PreviewLayer
        images={images}
        index={active}
        settings={settings}
        onClose={close}
        onIndex={change}
      />
    ) : null;
  return (
    <PreviewContext.Provider value={value}>
      {children}
      {layer &&
        (typeof document === "undefined"
          ? layer
          : createPortal(layer, document.body))}
    </PreviewContext.Provider>
  );
}
Image.PreviewGroup = PreviewGroup;
