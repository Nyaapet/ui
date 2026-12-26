import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { DatePicker } from "../../src/forms/DatePicker.js";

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

it("日期范围弹层打开时使用同一打开状态钩子", async () => {
  const user = userEvent.setup();
  render(<DatePicker.RangePicker aria-label="日期范围" />);
  const inputs = screen.getAllByRole("textbox");
  await user.click(inputs[0]!);
  expect(inputs[0]!.closest(".ny-ui-picker")).toHaveClass("ny-ui-picker-open");
  await user.keyboard("{Escape}");
});
