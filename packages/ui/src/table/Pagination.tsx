import {
  useId,
  useMemo,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Select } from "../forms/index.js";
import { useTranslation } from "../locale.js";

export type PaginationItemType =
  "page" | "prev" | "next" | "jump-prev" | "jump-next";

export interface PaginationProps {
  total?: number;
  current?: number;
  defaultCurrent?: number;
  pageSize?: number;
  defaultPageSize?: number;
  pageSizeOptions?: (number | string)[];
  showSizeChanger?: boolean;
  showTotal?: (total: number, range: [number, number]) => ReactNode;
  hideOnSinglePage?: boolean;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  size?: "small" | "middle" | "default";
  onChange?: (page: number, pageSize: number) => void;
  itemRender?: (
    page: number,
    type: PaginationItemType,
    original: ReactNode,
  ) => ReactNode;
}

const defaultPageSizes = [10, 20, 50, 100];

export function Pagination({
  size,
  className,
  style,
  itemRender,
  current: controlledCurrent,
  defaultCurrent = 1,
  pageSize: controlledPageSize,
  defaultPageSize = 10,
  pageSizeOptions = defaultPageSizes,
  showSizeChanger = false,
  showTotal,
  hideOnSinglePage = false,
  disabled = false,
  total = 0,
  onChange,
}: PaginationProps) {
  const sizeChangerId = useId();
  const [internalCurrent, setInternalCurrent] = useState(defaultCurrent);
  const [internalPageSize, setInternalPageSize] = useState(defaultPageSize);
  const current = Math.max(1, controlledCurrent ?? internalCurrent);
  const pageSize = Math.max(1, controlledPageSize ?? internalPageSize);
  const { t, locale: language } = useTranslation();
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(current, pageCount);
  const pages = useMemo(() => {
    if (pageCount <= 7)
      return Array.from({ length: pageCount }, (_, index) => index + 1) as (
        number | "jump-prev" | "jump-next"
      )[];
    if (page <= 4) return [1, 2, 3, 4, 5, "jump-next", pageCount] as const;
    if (page >= pageCount - 3)
      return [
        1,
        "jump-prev",
        pageCount - 4,
        pageCount - 3,
        pageCount - 2,
        pageCount - 1,
        pageCount,
      ] as const;
    return [
      1,
      "jump-prev",
      page - 1,
      page,
      page + 1,
      "jump-next",
      pageCount,
    ] as const;
  }, [page, pageCount]);
  if (hideOnSinglePage && pageCount <= 1) return null;
  const change = (nextPage: number, nextSize = pageSize) => {
    const safePage = Math.max(
      1,
      Math.min(nextPage, Math.max(1, Math.ceil(total / nextSize))),
    );
    if (controlledCurrent === undefined) setInternalCurrent(safePage);
    if (controlledPageSize === undefined) setInternalPageSize(nextSize);
    onChange?.(safePage, nextSize);
  };
  const renderItem = (
    type: PaginationItemType,
    original: ReactNode,
    pageNumber = page,
  ) => (itemRender ? itemRender(pageNumber, type, original) : original);
  const previous = (
    <button
      type="button"
      className="ny-ui-pagination-nav"
      aria-label={t("controls.previous")}
      disabled={disabled || page <= 1}
      onClick={() => change(page - 1)}
    >
      <ChevronLeft size={16} aria-hidden="true" />
    </button>
  );
  const next = (
    <button
      type="button"
      className="ny-ui-pagination-nav"
      aria-label={t("controls.next")}
      disabled={disabled || page >= pageCount}
      onClick={() => change(page + 1)}
    >
      <ChevronRight size={16} aria-hidden="true" />
    </button>
  );
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  return (
    <ul
      className={[
        "ny-ui-pagination",
        size === "small" && "ny-ui-pagination-small",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      aria-label={t("controls.pagination")}
    >
      {showTotal && (
        <li className="ny-ui-pagination-total-text">
          {showTotal(total, [from, to])}
        </li>
      )}
      <li
        className={
          page <= 1 || disabled ? "ny-ui-pagination-disabled" : undefined
        }
      >
        {renderItem("prev", previous)}
      </li>
      {pages.map((item, index) => {
        if (item === "jump-prev" || item === "jump-next")
          return (
            <li key={item + index}>
              {renderItem(
                item,
                <button
                  type="button"
                  aria-label={t(
                    item === "jump-prev"
                      ? "controls.previous"
                      : "controls.next",
                  )}
                  disabled={disabled}
                  onClick={() => change(page + (item === "jump-prev" ? -5 : 5))}
                >
                  …
                </button>,
              )}
            </li>
          );
        const button = (
          <button
            type="button"
            aria-label={t("pagination.page", { page: item })}
            aria-current={item === page ? "page" : undefined}
            disabled={disabled}
            onClick={() => change(item)}
          >
            {item}
          </button>
        );
        return (
          <li
            key={item}
            className={
              item === page ? "ny-ui-pagination-item-active" : undefined
            }
          >
            {renderItem("page", button, item)}
          </li>
        );
      })}
      <li
        className={
          page >= pageCount || disabled
            ? "ny-ui-pagination-disabled"
            : undefined
        }
      >
        {renderItem("next", next)}
      </li>
      {showSizeChanger && (
        <li className="ny-ui-pagination-options">
          <Select
            id={sizeChangerId}
            aria-label={t("controls.perPage")}
            disabled={disabled}
            value={String(pageSize)}
            options={pageSizeOptions.map((value) => ({
              value: String(value),
              label: `${value}${language === "zh-Hans" ? " 条/页" : language === "zh-Hant" ? " 筆/頁" : " / page"}`,
            }))}
            onChange={(value) => change(1, Number(value))}
          />
        </li>
      )}
    </ul>
  );
}
