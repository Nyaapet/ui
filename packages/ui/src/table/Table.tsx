import { useTranslation } from "../locale.js";
import {
  Fragment,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type Key,
  type ReactNode,
  type Ref,
} from "react";
import { Checkbox } from "../forms/Choice.js";
import { EmptyState } from "../primitives/empty-state.js";
import { Pagination, type PaginationProps } from "./Pagination.js";

type Breakpoint = "xs" | "sm" | "md" | "lg" | "xl" | "xxl";
type CellProps = {
  className?: string;
  style?: CSSProperties;
  [key: string]: unknown;
};
export interface TableColumn<T> {
  key?: Key;
  title?: ReactNode;
  dataIndex?: keyof T | string | readonly (string | number)[];
  width?: number | string;
  align?: "left" | "center" | "right";
  fixed?: boolean | "left" | "right" | "start" | "end";
  className?: string;
  responsive?: Breakpoint[];
  sorter?: (left: T, right: T) => number;
  render?: (value: unknown, record: T, index: number) => ReactNode;
  onHeaderCell?: (column: TableColumn<T>) => CellProps;
  onCell?: (record: T, index: number) => CellProps;
}
export type TableColumnsType<T> = TableColumn<T>[];
export type TableRef = HTMLTableElement;

interface RowSelection<T> {
  selectedRowKeys?: Key[];
  preserveSelectedRowKeys?: boolean;
  fixed?: boolean;
  getCheckboxProps?: (row: T) => ComponentProps<typeof Checkbox>;
  getTitleCheckboxProps?: () => ComponentProps<typeof Checkbox>;
  onChange?: (keys: Key[], rows: T[], info: { type: "all" | "single" }) => void;
}
interface Expandable<T> {
  expandedRowKeys?: Key[];
  defaultExpandedRowKeys?: Key[];
  defaultExpandAllRows?: boolean;
  expandedRowRender?: (record: T, index: number) => ReactNode;
  rowExpandable?: (record: T) => boolean;
  onExpand?: (expanded: boolean, record: T) => void;
  onExpandedRowsChange?: (keys: Key[]) => void;
  expandRowByClick?: boolean;
  expandIcon?: (props: {
    expanded: boolean;
    expandable: boolean;
    onExpand: (record: T, event: React.MouseEvent<HTMLElement>) => void;
    record: T;
  }) => ReactNode;
}
export interface TableProps<T extends object> extends Omit<
  ComponentPropsWithoutRef<"div">,
  "title"
> {
  ref?: Ref<TableRef>;
  columns?: TableColumnsType<T>;
  dataSource?: readonly T[];
  rowKey?: string | ((record: T) => Key);
  pagination?: false | PaginationProps;
  rowSelection?: RowSelection<T>;
  loading?: boolean;
  refreshing?: boolean;
  locale?: { emptyText?: ReactNode };
  size?: "small" | "middle" | "large";
  bordered?: boolean;
  expandable?: Expandable<T>;
  onRow?: (record: T, index: number) => ComponentPropsWithoutRef<"tr">;
  title?: () => ReactNode;
  footer?: () => ReactNode;
  showHeader?: boolean;
  caption?: ReactNode;
}

const breakpoints: Record<Breakpoint, string> = {
  xs: "(max-width: 575px)",
  sm: "(min-width: 576px)",
  md: "(min-width: 768px)",
  lg: "(min-width: 992px)",
  xl: "(min-width: 1200px)",
  xxl: "(min-width: 1600px)",
};
const noRows: never[] = [];

function valueAt<T>(record: T, dataIndex: TableColumn<T>["dataIndex"]) {
  if (dataIndex == null) return undefined;
  const path = Array.isArray(dataIndex) ? dataIndex : [dataIndex];
  return path.reduce<unknown>((value, part) => {
    if (value == null) return undefined;
    return (value as Record<string | number, unknown>)[part];
  }, record);
}
function keyFor<T>(
  record: T,
  rowKey: string | ((record: T) => Key),
  index: number,
): Key {
  const value =
    typeof rowKey === "function"
      ? rowKey(record)
      : (record as Record<string, unknown>)[rowKey];
  return (value as Key | undefined) ?? index;
}

export function Table<T extends object>({
  ref,
  dataSource = noRows,
  columns = [],
  rowKey = "key",
  pagination,
  rowSelection,
  loading,
  refreshing,
  locale,
  size = "large",
  bordered,
  expandable,
  className,
  title,
  footer,
  caption,
  showHeader = true,
  onRow,
  ...props
}: TableProps<T>) {
  const { t } = useTranslation();
  const tableRef = useRef<HTMLTableElement>(null);
  if (typeof ref === "function") ref(tableRef.current);
  else if (ref) ref.current = tableRef.current;
  const [pageState, setPage] = useState(1);
  const [sizeState, setPageSize] = useState(10);
  const [sort, setSort] = useState<{ key: Key; descending: boolean }>();
  const [selectionState, setSelection] = useState<Key[]>([]);
  const [expandedState, setExpanded] = useState<Key[]>(() =>
    expandable?.defaultExpandAllRows
      ? dataSource.map((record, index) => keyFor(record, rowKey, index))
      : (expandable?.defaultExpandedRowKeys ?? []),
  );
  const records = useRef(new Map<Key, T>());
  const selectedKeys = rowSelection?.selectedRowKeys ?? selectionState;
  const expandedKeys = expandable?.expandedRowKeys ?? expandedState;
  const config = pagination || {};
  const total = config.total ?? dataSource.length;
  const pageSize = Math.max(1, config.pageSize ?? sizeState);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(config.current ?? pageState, pageCount);
  const observed = columns
    .flatMap((column) => column.responsive ?? [])
    .sort()
    .join(",");
  const media = useMemo(() => {
    const names = new Set(observed.split(",").filter(Boolean) as Breakpoint[]);
    const queries =
      typeof window === "undefined" || !window.matchMedia
        ? []
        : Array.from(names, (name) => ({
            name,
            query: window.matchMedia(breakpoints[name]),
          }));
    return {
      subscribe(notify: () => void) {
        queries.forEach(({ query }) =>
          query.addEventListener("change", notify),
        );
        return () =>
          queries.forEach(({ query }) =>
            query.removeEventListener("change", notify),
          );
      },
      snapshot: () =>
        queries
          .filter((item) => item.query.matches)
          .map((item) => item.name)
          .join(","),
    };
  }, [observed]);
  const activeBreakpoints = useSyncExternalStore(
    media.subscribe,
    media.snapshot,
    () => "",
  ).split(",");
  const visibleColumns = columns.filter(
    (column) =>
      !column.responsive ||
      column.responsive.some((name) => activeBreakpoints.includes(name)),
  );
  const activeSort = visibleColumns.find(
    (column, index) =>
      (column.key ?? String(column.dataIndex ?? index)) === sort?.key,
  )?.sorter;
  const sorted =
    activeSort && sort
      ? [...dataSource].sort(
          (left, right) => (sort.descending ? -1 : 1) * activeSort(left, right),
        )
      : dataSource;
  const pageRows =
    pagination !== false && total <= sorted.length
      ? sorted.slice((current - 1) * pageSize, current * pageSize)
      : sorted;
  const keyOf = (record: T, index: number) => keyFor(record, rowKey, index);
  const rowColumns = visibleColumns.map((column, index) => ({
    ...column,
    key: column.key ?? String(column.dataIndex ?? index),
  }));

  const toggleSelection = (
    rows: readonly T[],
    checked: boolean,
    type: "all" | "single",
  ) => {
    if (!rowSelection) return;
    const nextKeys = new Set(selectedKeys);
    rows.forEach((row, index) => {
      const key = keyOf(row, index);
      if (checked) nextKeys.add(key);
      else nextKeys.delete(key);
    });
    const byKey = new Map(
      rowSelection.preserveSelectedRowKeys ? records.current : [],
    );
    dataSource.forEach((row, index) => byKey.set(keyOf(row, index), row));
    const nextRows = [...nextKeys]
      .map((key) => byKey.get(key))
      .filter((row): row is T => row !== undefined);
    const next = rowSelection.preserveSelectedRowKeys
      ? [...nextKeys]
      : nextRows.map((row, index) => keyOf(row, index));
    records.current = new Map(
      nextRows.map((row, index) => [keyOf(row, index), row]),
    );
    setSelection(next);
    rowSelection.onChange?.(next, nextRows, { type });
  };

  const columnsWithSelection = [...rowColumns];
  if (rowSelection) {
    const selectable = pageRows.filter(
      (row, index) =>
        !rowSelection.getCheckboxProps?.(row).disabled &&
        keyOf(row, index) !== undefined,
    );
    const checkedCount = selectable.filter((row, index) =>
      selectedKeys.includes(keyOf(row, index)),
    ).length;
    const titleProps = rowSelection.getTitleCheckboxProps?.();
    columnsWithSelection.unshift({
      key: "row-selection",
      width: 40,
      align: "center",
      title: (
        <Checkbox
          aria-label={t("controls.selectPage")}
          {...titleProps}
          checked={checkedCount > 0 && checkedCount === selectable.length}
          indeterminate={checkedCount > 0 && checkedCount < selectable.length}
          disabled={titleProps?.disabled || !selectable.length}
          onChange={(event) =>
            toggleSelection(selectable, event.target.checked, "all")
          }
        />
      ),
      render: (_value, record, index) => (
        <Checkbox
          aria-label={t("controls.selectRow", { id: keyOf(record, index) })}
          {...rowSelection.getCheckboxProps?.(record)}
          checked={selectedKeys.includes(keyOf(record, index))}
          onChange={(event) =>
            toggleSelection([record], event.target.checked, "single")
          }
        />
      ),
    });
  }
  const toggleExpanded = (
    record: T,
    index: number,
    event?: React.MouseEvent<HTMLElement>,
  ) => {
    event?.stopPropagation();
    if (!expandable) return;
    const key = keyOf(record, index);
    const expanded = expandedKeys.includes(key);
    const next = expanded
      ? expandedKeys.filter((item) => item !== key)
      : [...expandedKeys, key];
    if (expandable.expandedRowKeys === undefined) setExpanded(next);
    expandable.onExpand?.(!expanded, record);
    expandable.onExpandedRowsChange?.(next);
  };
  return (
    <div
      {...props}
      className={["ny-ui-table-wrapper", className].filter(Boolean).join(" ")}
      aria-busy={!!loading || !!refreshing}
    >
      {title?.()}
      <table
        ref={tableRef}
        className={`ny-ui-table ny-ui-table-${size}${bordered ? " ny-ui-table-bordered" : ""}`}
      >
        {caption != null && <caption>{caption}</caption>}
        {showHeader && (
          <thead>
            <tr>
              {columnsWithSelection.map((column, index) => {
                const key = column.key ?? index;
                const sortable = Boolean(column.sorter);
                const sortKey = column.key ?? String(column.dataIndex ?? index);
                const headerProps = column.onHeaderCell?.(column) ?? {};
                const header = sortable ? (
                  <button
                    className="ny-ui-table-sort"
                    type="button"
                    aria-pressed={sort?.key === sortKey}
                    onClick={() =>
                      setSort((previous) =>
                        previous?.key !== sortKey
                          ? { key: sortKey, descending: false }
                          : previous.descending
                            ? undefined
                            : { key: sortKey, descending: true },
                      )
                    }
                  >
                    {column.title}
                    <span
                      aria-hidden="true"
                      className="ny-ui-table-sort-mark"
                    />
                  </button>
                ) : (
                  column.title
                );
                return (
                  <th
                    key={key}
                    {...(headerProps as React.ThHTMLAttributes<HTMLTableCellElement>)}
                    scope="col"
                    className={[column.className, headerProps.className]
                      .filter(Boolean)
                      .join(" ")}
                    style={{
                      width: column.width,
                      textAlign: column.align,
                      ...headerProps.style,
                    }}
                    aria-sort={
                      sortable
                        ? sort?.key !== sortKey
                          ? "none"
                          : sort.descending
                            ? "descending"
                            : "ascending"
                        : undefined
                    }
                  >
                    {header}
                  </th>
                );
              })}
            </tr>
          </thead>
        )}
        <tbody>
          {!pageRows.length && !loading ? (
            <tr>
              <td colSpan={columnsWithSelection.length}>
                <EmptyState
                  description={locale?.emptyText ?? t("status.noData")}
                />
              </td>
            </tr>
          ) : (
            pageRows.map((record, rowIndex) => {
              const key = keyOf(record, rowIndex);
              const expandableRow = Boolean(
                expandable?.expandedRowRender &&
                (expandable.rowExpandable?.(record) ?? true),
              );
              const expanded = expandedKeys.includes(key);
              const rowProps = onRow?.(record, rowIndex) ?? {};
              return (
                <Fragment key={String(key)}>
                  <tr
                    key={String(key)}
                    {...rowProps}
                    onClick={(event) => {
                      rowProps.onClick?.(event);
                      if (expandable?.expandRowByClick && expandableRow)
                        toggleExpanded(record, rowIndex, event);
                    }}
                  >
                    {expandable && (
                      <td className="ny-ui-table-expand-icon-cell">
                        {expandableRow &&
                          (expandable.expandIcon?.({
                            expanded,
                            expandable: expandableRow,
                            onExpand: (item, event) =>
                              toggleExpanded(item, rowIndex, event),
                            record,
                          }) ?? (
                            <button
                              type="button"
                              className="ny-ui-table-row-expand-icon"
                              aria-label={t(
                                expanded
                                  ? "controls.collapseRow"
                                  : "controls.expandRow",
                              )}
                              aria-expanded={expanded}
                              onClick={(event) =>
                                toggleExpanded(record, rowIndex, event)
                              }
                            >
                              {expanded ? "−" : "+"}
                            </button>
                          ))}
                      </td>
                    )}
                    {columnsWithSelection.map((column, columnIndex) => {
                      const value = valueAt(record, column.dataIndex);
                      const cellProps = column.onCell?.(record, rowIndex) ?? {};
                      return (
                        <td
                          key={String(column.key ?? columnIndex)}
                          {...(cellProps as React.TdHTMLAttributes<HTMLTableCellElement>)}
                          className={[column.className, cellProps.className]
                            .filter(Boolean)
                            .join(" ")}
                          style={{
                            textAlign: column.align,
                            ...cellProps.style,
                          }}
                        >
                          {column.render
                            ? column.render(value, record, rowIndex)
                            : String(value ?? "")}
                        </td>
                      );
                    })}
                  </tr>
                  {expanded && expandable?.expandedRowRender && (
                    <tr key={`${String(key)}-expanded`}>
                      <td
                        colSpan={
                          columnsWithSelection.length + (expandable ? 1 : 0)
                        }
                      >
                        {expandable.expandedRowRender(record, rowIndex)}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })
          )}
        </tbody>
      </table>
      {(loading || refreshing) && (
        <div className="ny-ui-table-loading" role="status">
          {t("status.loading")}
        </div>
      )}
      {pagination !== false && total > 0 && (
        <Pagination
          {...config}
          className="ny-ui-table-pagination"
          size={size === "small" ? "small" : "default"}
          current={current}
          pageSize={pageSize}
          total={total}
          onChange={(page, nextSize) => {
            setPage(page);
            setPageSize(nextSize);
            config.onChange?.(page, nextSize);
          }}
        />
      )}
      {footer?.()}
    </div>
  );
}
