import { render, screen } from "@testing-library/react";
import { createRef, type FormEvent } from "react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { Button } from "../src/button.js";

test("基础 Button 默认不提交，显式 submit 才提交", async () => {
  const user = userEvent.setup();
  const submit = vi.fn((event: FormEvent<HTMLFormElement>) =>
    event.preventDefault(),
  );
  render(
    <form onSubmit={submit}>
      <Button>返回</Button>
      <Button type="submit">确认</Button>
    </form>,
  );

  await user.click(screen.getByRole("button", { name: "返回" }));
  expect(submit).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "确认" }));
  expect(submit).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "返回" })).toHaveAttribute(
    "type",
    "button",
  );
});

test("基础 Button loading 会阻止点击并暴露忙碌状态", async () => {
  const user = userEvent.setup();
  const onClick = vi.fn();
  render(
    <Button loading onClick={onClick}>
      保存
    </Button>,
  );

  const button = screen.getByRole("button", { name: "保存" });
  await user.click(button);
  expect(onClick).not.toHaveBeenCalled();
  expect(button).toBeDisabled();
  expect(button).toHaveAttribute("aria-busy", "true");
  expect(button).toHaveAttribute("data-loading", "true");
  expect(button.querySelector(".ny-spinner")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
  expect(button.querySelector(".ny-button-label")).toHaveTextContent("保存");
});

test("基础 Button 的三种 variant 保持可区分的状态标记并支持键盘焦点", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Button variant="primary">主要</Button>
      <Button>默认</Button>
      <Button variant="ghost">文字</Button>
    </>,
  );

  expect(screen.getByRole("button", { name: "主要" })).toHaveAttribute(
    "data-variant",
    "primary",
  );
  expect(screen.getByRole("button", { name: "默认" })).toHaveAttribute(
    "data-variant",
    "default",
  );
  expect(screen.getByRole("button", { name: "文字" })).toHaveAttribute(
    "data-variant",
    "ghost",
  );

  await user.tab();
  expect(screen.getByRole("button", { name: "主要" })).toHaveFocus();
});

test("基础 Button 的 ref 指向实际 button 节点", () => {
  const ref = createRef<HTMLButtonElement>();
  render(<Button ref={ref}>编辑</Button>);

  expect(ref.current).toBe(screen.getByRole("button", { name: "编辑" }));
});
