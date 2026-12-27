import dayjs, { type Dayjs } from "dayjs";
import * as Popover from "@radix-ui/react-popover";
import { CalendarDays, ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { useFieldDisabled } from "./Form.js";
import { useTranslation } from "../locale.js";

export interface DatePickerProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "value" | "defaultValue" | "onChange"
> {
  value?: Dayjs | null;
  defaultValue?: Dayjs | null;
  format?: string;
  onChange?: (value: Dayjs | null, dateString: string) => void;
  onOpenChange?: (open: boolean) => void;
  allowClear?: boolean;
  disabledDate?: (current: Dayjs) => boolean;
  showTime?: boolean | { format?: string; minuteStep?: number };
}
function formatDate(value: Dayjs | null | undefined, format: string) {
  return value?.isValid() ? value.format(format) : "";
}
function parseDate(value: string) {
  const parsed = dayjs(value);
  return parsed.isValid() ? parsed : null;
}
function CalendarPanel({
  value,
  viewMonth,
  onViewMonth,
  onSelect,
  disabledDate,
  showTime,
  onTimeChange,
}: {
  value?: Dayjs | null;
  viewMonth: Dayjs;
  onViewMonth: (month: Dayjs) => void;
  onSelect: (day: Dayjs) => void;
  disabledDate?: (day: Dayjs) => boolean;
  showTime?: boolean | { format?: string; minuteStep?: number };
  onTimeChange?: (value: string) => void;
}) {
  const { locale } = useTranslation();
  const english = locale === "en-US" || locale === "en-GB";
  const weekdays = english
    ? ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]
    : ["日", "一", "二", "三", "四", "五", "六"];
  const start = viewMonth.startOf("month").startOf("week");
  const days = Array.from({ length: 42 }, (_, index) =>
    start.add(index, "day"),
  );
  return (
    <div className="ny-ui-picker-panel">
      <div className="ny-ui-picker-header">
        <button
          type="button"
          aria-label={english ? "Previous month" : "上个月"}
          onClick={() => onViewMonth(viewMonth.subtract(1, "month"))}
        >
          <ChevronLeft size={14} aria-hidden="true" />
        </button>
        <span className="ny-ui-picker-header-view">
          {viewMonth.format(english ? "MMMM YYYY" : "YYYY年M月")}
        </span>
        <button
          type="button"
          aria-label={english ? "Next month" : "下个月"}
          onClick={() => onViewMonth(viewMonth.add(1, "month"))}
        >
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
      <div className="ny-ui-picker-content">
        <table>
          <thead>
            <tr>
              {weekdays.map((day) => (
                <th key={day} scope="col">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 6 }, (_, row) => (
              <tr key={row}>
                {days.slice(row * 7, row * 7 + 7).map((day) => {
                  const selected = Boolean(value?.isSame(day, "day"));
                  const inView = day.month() === viewMonth.month();
                  const disabled = disabledDate?.(day) ?? false;
                  return (
                    <td key={day.format("YYYY-MM-DD")}>
                      <button
                        type="button"
                        disabled={disabled}
                        className={`ny-ui-picker-cell ${inView ? "ny-ui-picker-cell-in-view" : ""} ${selected ? "ny-ui-picker-cell-selected" : ""} ${disabled ? "ny-ui-picker-cell-disabled" : ""}`}
                        onClick={() => onSelect(day)}
                      >
                        <span className="ny-ui-picker-cell-inner">
                          {day.date()}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {showTime && (
        <label className="ny-ui-picker-time-panel">
          {english ? "Time" : "时间"}
          <input
            type="time"
            step={String(
              ((typeof showTime === "object" && showTime.minuteStep) || 1) * 60,
            )}
            value={value?.format("HH:mm") ?? "00:00"}
            onChange={(event) => onTimeChange?.(event.currentTarget.value)}
          />
        </label>
      )}
    </div>
  );
}
function DateInput({
  value,
  defaultValue,
  onChange,
  onOpenChange,
  disabled: disabledProp,
  className,
  format = "YYYY-MM-DD",
  allowClear = true,
  disabledDate,
  showTime,
  ...props
}: DatePickerProps) {
  const { t } = useTranslation();
  const disabled = useFieldDisabled(disabledProp);
  const controlled = value !== undefined;
  const [local, setLocal] = useState<Dayjs | null>(defaultValue ?? null);
  const current = controlled ? (value ?? null) : local;
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Dayjs>(() => current ?? dayjs());
  const inputRef = useRef<HTMLInputElement>(null);
  const restoringFocus = useRef(false);
  const restoreFocus = () => {
    restoringFocus.current = true;
    requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
      requestAnimationFrame(() => {
        restoringFocus.current = false;
      });
    });
  };
  const setOpened = (next: boolean) => {
    if (!disabled) setOpen(next);
    onOpenChange?.(next);
    if (!next) restoreFocus();
  };
  const update = (raw: string) => {
    const next = raw ? parseDate(raw) : null;
    if (next && disabledDate?.(next)) return;
    if (!controlled) setLocal(next);
    if (next) setViewMonth(next);
    onChange?.(next, raw);
  };
  const chooseDay = (day: Dayjs) => {
    if (disabledDate?.(day)) return;
    const next = day
      .hour(current?.hour() ?? 0)
      .minute(current?.minute() ?? 0)
      .second(0);
    if (!controlled) setLocal(next);
    setViewMonth(next);
    onChange?.(next, next.format(format));
    if (!showTime) setOpened(false);
  };
  const chooseTime = (raw: string) => {
    const parts = raw.split(":");
    const hour = Number(parts[0] ?? "");
    const minute = Number(parts[1] ?? "");
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
    const next = (current ?? dayjs()).hour(hour).minute(minute).second(0);
    if (!controlled) setLocal(next);
    onChange?.(next, next.format(format));
  };
  return (
    <Popover.Root open={open} onOpenChange={setOpened}>
      <Popover.Anchor asChild>
        <span
          className={`ny-ui-picker ${open ? "ny-ui-picker-open" : ""} ${className ?? ""}`}
        >
          <span className="ny-ui-picker-input">
            <input
              {...props}
              ref={inputRef}
              type="text"
              value={formatDate(current, format)}
              placeholder={props.placeholder ?? t("controls.date")}
              disabled={disabled}
              onFocus={() => {
                if (!restoringFocus.current) setOpened(true);
              }}
              onClick={() => setOpened(true)}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setOpened(false);
                }
              }}
              onChange={(event) => update(event.currentTarget.value)}
            />
          </span>
          <CalendarDays size={14} aria-hidden="true" />
          {allowClear && current && !disabled && (
            <button
              type="button"
              className="ny-ui-picker-clear"
              aria-label={t("controls.dateClear")}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => update("")}
            >
              <X size={12} aria-hidden="true" />
            </button>
          )}
        </span>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          className="ny-ui-picker-dropdown"
          sideOffset={5}
          align="start"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocus();
          }}
        >
          <CalendarPanel
            value={current}
            viewMonth={viewMonth}
            onViewMonth={setViewMonth}
            onSelect={chooseDay}
            disabledDate={disabledDate}
            showTime={showTime}
            onTimeChange={chooseTime}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

export interface RangePickerProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "value" | "defaultValue" | "onChange" | "id" | "placeholder"
> {
  value?: [Dayjs | null, Dayjs | null] | null;
  defaultValue?: [Dayjs | null, Dayjs | null] | null;
  format?: string;
  placeholder?: [string, string];
  id?: { start?: string; end?: string };
  onChange?: (value: [Dayjs, Dayjs] | null, strings: [string, string]) => void;
  onOpenChange?: (open: boolean) => void;
  allowClear?: boolean;
  separator?: ReactNode;
  disabledDate?: (current: Dayjs) => boolean;
  showTime?: boolean | { format?: string; minuteStep?: number };
}
function RangePicker({
  value,
  defaultValue,
  onChange,
  onOpenChange,
  disabled: disabledProp,
  className,
  format = "YYYY-MM-DD",
  placeholder = ["开始日期", "结束日期"],
  id,
  allowClear = true,
  separator = "–",
  disabledDate,
  showTime,
  ...props
}: RangePickerProps) {
  const { t } = useTranslation();
  const disabled = useFieldDisabled(disabledProp);
  const controlled = value !== undefined;
  const [local, setLocal] = useState<[Dayjs | null, Dayjs | null]>(
    defaultValue ?? [null, null],
  );
  const current = controlled ? (value ?? [null, null]) : local;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<0 | 1>(0);
  const [viewMonth, setViewMonth] = useState<Dayjs>(
    () => current[0] ?? current[1] ?? dayjs(),
  );
  const startInputRef = useRef<HTMLInputElement>(null);
  const endInputRef = useRef<HTMLInputElement>(null);
  const restoringFocus = useRef(false);
  const restoreFocus = (index: 0 | 1 = activeIndex) => {
    restoringFocus.current = true;
    requestAnimationFrame(() => {
      (index === 0 ? startInputRef : endInputRef).current?.focus({
        preventScroll: true,
      });
      requestAnimationFrame(() => {
        restoringFocus.current = false;
      });
    });
  };
  const setOpened = (next: boolean) => {
    if (!disabled) setOpen(next);
    onOpenChange?.(next);
    if (!next) restoreFocus();
  };
  const update = (index: 0 | 1, raw: string) => {
    const next: [Dayjs | null, Dayjs | null] = [...current] as [
      Dayjs | null,
      Dayjs | null,
    ];
    next[index] = raw ? parseDate(raw) : null;
    if (next[index] && disabledDate?.(next[index]!)) return;
    if (!controlled) setLocal(next);
    if (next[index]) setViewMonth(next[index]!);
    onChange?.(next[0] && next[1] ? [next[0], next[1]] : null, [
      formatDate(next[0], format),
      formatDate(next[1], format),
    ]);
  };
  const chooseDay = (day: Dayjs) => {
    if (disabledDate?.(day)) return;
    const next: [Dayjs | null, Dayjs | null] = [...current] as [
      Dayjs | null,
      Dayjs | null,
    ];
    next[activeIndex] = day
      .hour(current[activeIndex]?.hour() ?? 0)
      .minute(current[activeIndex]?.minute() ?? 0)
      .second(0);
    if (!controlled) setLocal(next);
    setViewMonth(day);
    onChange?.(next[0] && next[1] ? [next[0], next[1]] : null, [
      formatDate(next[0], format),
      formatDate(next[1], format),
    ]);
    if (activeIndex === 0) {
      setActiveIndex(1);
      restoreFocus(1);
    } else if (!showTime) setOpened(false);
  };
  const chooseTime = (raw: string) => {
    const parts = raw.split(":");
    const hour = Number(parts[0] ?? "");
    const minute = Number(parts[1] ?? "");
    if (!Number.isFinite(hour) || !Number.isFinite(minute)) return;
    const next: [Dayjs | null, Dayjs | null] = [...current] as [
      Dayjs | null,
      Dayjs | null,
    ];
    next[activeIndex] = (next[activeIndex] ?? dayjs())
      .hour(hour)
      .minute(minute)
      .second(0);
    if (!controlled) setLocal(next);
    onChange?.(next[0] && next[1] ? [next[0], next[1]] : null, [
      formatDate(next[0], format),
      formatDate(next[1], format),
    ]);
  };
  return (
    <Popover.Root open={open} onOpenChange={setOpened}>
      <Popover.Anchor asChild>
        <span
          className={`ny-ui-picker ny-ui-picker-range ${open ? "ny-ui-picker-open" : ""} ${className ?? ""}`}
        >
          <span className="ny-ui-picker-input">
            <input
              {...props}
              ref={startInputRef}
              id={id?.start}
              type="text"
              value={formatDate(current[0], format)}
              placeholder={placeholder[0]}
              disabled={disabled}
              onFocus={() => {
                if (restoringFocus.current) return;
                setActiveIndex(0);
                setOpened(true);
              }}
              onClick={() => {
                setActiveIndex(0);
                setOpened(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setOpened(false);
                }
              }}
              onChange={(event) => update(0, event.currentTarget.value)}
            />
            <span aria-hidden="true">{separator}</span>
            <input
              {...props}
              ref={endInputRef}
              id={id?.end}
              type="text"
              value={formatDate(current[1], format)}
              placeholder={placeholder[1]}
              disabled={disabled}
              onFocus={() => {
                if (restoringFocus.current) return;
                setActiveIndex(1);
                setOpened(true);
              }}
              onClick={() => {
                setActiveIndex(1);
                setOpened(true);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  event.preventDefault();
                  setOpened(false);
                }
              }}
              onChange={(event) => update(1, event.currentTarget.value)}
            />
          </span>
          <CalendarDays size={14} aria-hidden="true" />
          {allowClear && (current[0] || current[1]) && !disabled && (
            <button
              type="button"
              className="ny-ui-picker-clear"
              aria-label={t("controls.dateClear")}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                if (!controlled) setLocal([null, null]);
                onChange?.(null, ["", ""]);
              }}
            >
              <X size={12} aria-hidden="true" />
            </button>
          )}
        </span>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          className="ny-ui-picker-dropdown"
          sideOffset={5}
          align="start"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            restoreFocus();
          }}
        >
          <CalendarPanel
            value={current[activeIndex]}
            viewMonth={viewMonth}
            onViewMonth={setViewMonth}
            onSelect={chooseDay}
            disabledDate={disabledDate}
            showTime={showTime}
            onTimeChange={chooseTime}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
export const DatePicker = Object.assign(DateInput, { RangePicker });
