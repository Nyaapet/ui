import RcPagination from "@rc-component/pagination";
import { useId, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Select } from "../forms/index.js";
import type { PaginationProps as RcPaginationProps } from "@rc-component/pagination";
import zhCN from "@rc-component/pagination/locale/zh_CN";
import zhTW from "@rc-component/pagination/locale/zh_TW";
import enGB from "@rc-component/pagination/locale/en_GB";
import enUS from "@rc-component/pagination/locale/en_US";

import { useTranslation } from "../locale.js";

export interface PaginationProps extends RcPaginationProps {
  size?: "small" | "middle" | "default";
}

export function Pagination({
  size,
  className,
  itemRender,
  current: controlledCurrent,
  defaultCurrent,
  onChange,
  ...props
}: PaginationProps) {
  const sizeChangerId = useId();
  const [internalCurrent, setInternalCurrent] = useState(
    controlledCurrent ?? defaultCurrent ?? 1,
  );
  const current = controlledCurrent ?? internalCurrent;
  const { t, locale: language } = useTranslation();
  const locale = {
    "zh-Hans": zhCN,
    "zh-Hant": zhTW,
    "en-GB": enGB,
    "en-US": enUS,
  }[language];
  return (
    <RcPagination
      {...props}
      defaultCurrent={defaultCurrent}
      current={current}
      onChange={(page, pageSize) => {
        if (controlledCurrent === undefined) setInternalCurrent(page);
        onChange?.(page, pageSize);
      }}
      className={[size === "small" && "ny-ui-pagination-small", className]
        .filter(Boolean)
        .join(" ")}
      aria-label={t("controls.pagination")}
      itemRender={(page, type, original) => {
        const button =
          type === "page" ? (
            <button
              aria-label={t("pagination.page", { page })}
              aria-current={page === current ? "page" : undefined}
              type="button"
              tabIndex={-1}
              disabled={props.disabled}
            >
              {page}
            </button>
          ) : (
            original
          );
        return itemRender ? itemRender(page, type, button) : button;
      }}
      locale={locale}
      prefixCls="ny-ui-pagination"
      prevIcon={
        <button
          type="button"
          className="ny-ui-pagination-nav"
          aria-label={t("controls.previous")}
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
      }
      nextIcon={
        <button
          type="button"
          className="ny-ui-pagination-nav"
          aria-label={t("controls.next")}
        >
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      }
      jumpPrevIcon={<span aria-hidden="true">…</span>}
      jumpNextIcon={<span aria-hidden="true">…</span>}
      sizeChangerRender={({
        size: value,
        options,
        disabled,
        onSizeChange,
        className: selectClass,
      }) => (
        <Select
          id={sizeChangerId}
          aria-label={t("controls.perPage")}
          className={selectClass}
          disabled={disabled}
          value={value}
          options={options}
          showSearch={false}
          popupMatchSelectWidth={false}
          onChange={(nextValue) => onSizeChange(String(nextValue))}
        />
      )}
    />
  );
}
