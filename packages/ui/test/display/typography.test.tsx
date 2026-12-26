import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Typography } from "../../src/display/typography.js";

it("行内编辑按 Escape 取消且失焦不会重复提交", async () => {
  const change = vi.fn();
  const user = userEvent.setup();
  render(
    <Typography.Text editable={{ tooltip: "编辑标题", onChange: change }}>
      原标题
    </Typography.Text>,
  );
  await user.click(screen.getByRole("button", { name: "编辑标题" }));
  const field = screen.getByRole("textbox", { name: "编辑标题" });
  await user.clear(field);
  await user.type(field, "新标题");
  await user.keyboard("{Escape}");
  await waitFor(() => expect(screen.getByText("原标题")).toBeInTheDocument());
  expect(change).not.toHaveBeenCalled();
});

it("行内编辑按 Enter 只提交一次", async () => {
  const change = vi.fn();
  const user = userEvent.setup();
  render(
    <Typography.Text editable={{ tooltip: "编辑标题", onChange: change }}>
      原标题
    </Typography.Text>,
  );
  await user.click(screen.getByRole("button", { name: "编辑标题" }));
  const field = screen.getByRole("textbox", { name: "编辑标题" });
  await user.clear(field);
  await user.type(field, "新标题");
  await user.keyboard("{Enter}");
  await waitFor(() => expect(change).toHaveBeenCalledWith("新标题"));
  expect(change).toHaveBeenCalledOnce();
});
