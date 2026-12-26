import { Empty, List } from "../src/display/surfaces.js";
import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import dayjs from "dayjs";
import { LocaleProvider } from "../src/locale.js";
import type { Locale } from "../src/locale.js";
import { Input } from "../src/forms/Input.js";
import { DatePicker } from "../src/forms/DatePicker.js";
import { Select } from "../src/forms/Select.js";
import { Pagination } from "../src/table/Pagination.js";
import { Modal } from "../src/overlays/dialog.js";

afterEach(() => vi.unstubAllGlobals());

it("切换每页条数时保留分页回调", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  const changed = vi.fn();
  render(
    <LocaleProvider locale="zh-Hans">
      <Pagination
        current={1}
        pageSize={20}
        total={920}
        showSizeChanger
        onChange={changed}
      />
    </LocaleProvider>,
  );
  fireEvent.mouseDown(screen.getByRole("combobox", { name: "每页条数" }));
  fireEvent.click(
    await screen.findByText("50 条/页", {
      selector: ".ny-ui-select-item-option-content",
    }),
  );
  expect(changed).toHaveBeenCalledWith(1, 50);
});

it("非受控分页器为当前页提供 aria-current 并随键盘点击更新", async () => {
  const user = userEvent.setup();
  render(<Pagination pageSize={10} total={30} />);
  const first = screen.getByRole("button", { name: "第 1 页" });
  expect(first).toHaveAttribute("aria-current", "page");
  await user.click(screen.getByRole("button", { name: "第 2 页" }));
  expect(screen.getByRole("button", { name: "第 2 页" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(first).not.toHaveAttribute("aria-current", "page");
});

it("非受控分页器保留 defaultCurrent", () => {
  render(<Pagination defaultCurrent={2} pageSize={10} total={30} />);
  expect(screen.getByRole("button", { name: "第 2 页" })).toHaveAttribute(
    "aria-current",
    "page",
  );
});

it("等待选项期间离开下拉框，加载完成不会重新展开", async () => {
  const content = (loading: boolean) => (
    <LocaleProvider locale="en-GB">
      <Select
        aria-label="entries"
        loading={loading}
        options={loading ? [] : [{ value: "found", label: "found" }]}
      />
      <button>Elsewhere</button>
    </LocaleProvider>
  );
  const ui = render(content(true));
  const field = screen.getByRole("combobox", { name: "entries" });
  const user = userEvent.setup();
  await user.click(field);
  expect(field).toHaveAttribute("aria-expanded", "true");
  const elsewhere = screen.getByRole("button", { name: "Elsewhere" });
  await user.click(elsewhere);
  await waitFor(() => expect(field).toHaveAttribute("aria-expanded", "false"));
  expect(elsewhere).toHaveFocus();
  ui.rerender(content(false));
  expect(field).toHaveAttribute("aria-expanded", "false");
});

it("切换语言更新控件和门户标签，保留输入、日期值与分页语义", async () => {
  const changed = vi.fn();
  const date = dayjs("2026-11-08T08:30:00");
  const originalLocale = dayjs.locale();
  const content = (locale: Locale) => (
    <LocaleProvider locale={locale}>
      <Input.Password aria-label="draft" defaultValue="条目标题" />
      <Select
        aria-label="selected entry"
        allowClear
        defaultValue="entry-id"
        options={[{ value: "entry-id", label: "条目标题" }]}
      />
      <DatePicker value={date} onChange={changed} />
      <Pagination current={2} pageSize={10} total={30} onChange={changed} />
      <Modal open title="条目标题">
        <span>条目内容</span>
      </Modal>
    </LocaleProvider>
  );
  const view = render(content("en-GB"));
  expect(
    screen.getByRole("button", { name: "Show password" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  view.rerender(content("zh-Hant"));
  expect(screen.getByRole("button", { name: "清除" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "取消" })).toBeInTheDocument();
  expect(screen.getByLabelText("draft")).toHaveValue("条目标题");
  expect(screen.getByText("条目内容")).toBeInTheDocument();
  expect(screen.getByDisplayValue("2026-11-08")).toBeInTheDocument();
  expect(dayjs.locale()).toBe(originalLocale);
  expect(date.format("YYYY-MM-DD HH:mm")).toBe("2026-11-08 08:30");
  expect(changed).not.toHaveBeenCalled();
  view.rerender(content("en-US"));
  fireEvent.click(screen.getByRole("button", { name: "Page 3" }));
  expect(changed).toHaveBeenCalledWith(3, 10);
});

it("默认空状态随四语更新，调用方提供的标题和显式空描述保持原值", () => {
  const content = (locale: Locale) => (
    <LocaleProvider locale={locale}>
      <section data-testid="list">
        <List dataSource={[]} renderItem={() => null} />
      </section>
      <Empty description="原始内容 centre" />
      <Empty data-testid="explicit-empty" description={null} />
    </LocaleProvider>
  );
  const view = render(content("zh-Hans"));
  const list = screen.getByTestId("list");
  for (const [locale, label] of [
    ["zh-Hans", "暂无数据"],
    ["zh-Hant", "暫無資料"],
    ["en-GB", "No data"],
    ["en-US", "No data"],
  ] as const) {
    view.rerender(content(locale));
    expect(list).toHaveTextContent(label);
    expect(screen.getByText("原始内容 centre")).toBeVisible();
    expect(screen.getByTestId("explicit-empty")).toBeEmptyDOMElement();
  }
});
