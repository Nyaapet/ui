import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import dayjs from "dayjs";
import { DatePicker } from "../../src/forms/DatePicker.js";
import { LocaleProvider } from "../../src/locale.js";

it("单日期弹层打开时暴露稳定的打开状态样式钩子", async () => {
  const user = userEvent.setup();
  render(<DatePicker aria-label="截止日期" />);
  const input = screen.getByRole("textbox", { name: "截止日期" });
  await user.click(input);
  const picker = input.closest(".ny-ui-picker");
  expect(picker).toHaveClass("ny-ui-picker-open");
  await user.keyboard("{Escape}");
  await waitFor(() => expect(picker).not.toHaveClass("ny-ui-picker-open"));
});

it("单日期弹层提供月份导航和日历日期按钮", async () => {
  const user = userEvent.setup();
  render(<DatePicker aria-label="截止日期" />);
  await user.click(screen.getByRole("textbox", { name: "截止日期" }));
  expect(screen.getByRole("button", { name: "上个月" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "下个月" })).toBeInTheDocument();
  expect(screen.getAllByRole("button").length).toBeGreaterThan(28);
});

it("日期范围弹层打开时使用同一打开状态钩子", async () => {
  const user = userEvent.setup();
  render(<DatePicker.RangePicker aria-label="日期范围" />);
  const inputs = screen.getAllByRole("textbox");
  await user.click(inputs[0]!);
  expect(inputs[0]!.closest(".ny-ui-picker")).toHaveClass("ny-ui-picker-open");
  await user.keyboard("{Escape}");
});

it("日期范围支持跨月选择并在结束日期后回焦输入框", async () => {
  const user = userEvent.setup();
  render(
    <DatePicker.RangePicker
      defaultValue={[dayjs("2026-12-10"), null]}
      format="YYYY-MM-DD"
    />,
  );
  const inputs = screen.getAllByRole("textbox");
  await user.click(inputs[1]!);
  await user.click(screen.getByRole("button", { name: "下个月" }));
  const nextMonthDay = screen
    .getAllByRole("button", { name: "5" })
    .find((button) => button.classList.contains("ny-ui-picker-cell-in-view"));
  if (!nextMonthDay) throw new Error("找不到下个月的 5 号");
  await user.click(nextMonthDay);
  expect(inputs[0]).toHaveValue("2026-12-10");
  expect(inputs[1]).toHaveValue("2027-01-05");
  await waitFor(() => expect(inputs[1]).toHaveFocus());
});

it("禁用日期不会被点击选择", async () => {
  const user = userEvent.setup();
  render(
    <DatePicker.RangePicker
      defaultValue={[dayjs("2027-01-01"), null]}
      disabledDate={(date) => date.isSame("2027-01-05", "day")}
    />,
  );
  const inputs = screen.getAllByRole("textbox");
  await user.click(inputs[0]!);
  const disabled = screen
    .getAllByRole("button", { name: "5" })
    .find((button) => button.classList.contains("ny-ui-picker-cell-in-view"));
  if (!disabled) throw new Error("找不到禁用的 5 号");
  expect(disabled).toBeDisabled();
  await user.click(disabled);
  expect(inputs[0]).toHaveValue("2027-01-01");
  expect(inputs[1]).toHaveValue("");
  expect(inputs[0]!.closest(".ny-ui-picker")).toHaveClass("ny-ui-picker-open");
});

it("Escape 关闭日期范围后将焦点恢复到当前输入框", async () => {
  const user = userEvent.setup();
  render(<DatePicker.RangePicker />);
  const inputs = screen.getAllByRole("textbox");
  await user.click(inputs[1]!);
  await user.keyboard("{Escape}");
  await waitFor(() => expect(inputs[1]).toHaveFocus());
});

it("日期面板跟随英文 locale 并显示时间选择", async () => {
  const user = userEvent.setup();
  render(
    <LocaleProvider locale="en-US">
      <DatePicker aria-label="Due date" showTime />
    </LocaleProvider>,
  );
  await user.click(screen.getByRole("textbox", { name: "Due date" }));
  expect(
    screen.getByRole("button", { name: "Previous month" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Time")).toBeInTheDocument();
});
