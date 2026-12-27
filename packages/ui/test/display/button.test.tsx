import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { Button } from "../../src/display/controls.js";

test("增强 Button 的链接 loading 暴露忙碌状态并阻止导航", () => {
  const onClick = vi.fn();
  render(
    <Button href="/next" loading onClick={onClick}>
      下一步
    </Button>,
  );

  const link = screen.getByRole("link", { name: "下一步" });
  expect(link).toHaveAttribute("aria-busy", "true");
  expect(link).toHaveAttribute("aria-disabled", "true");
  expect(link).not.toHaveAttribute("href");
  expect(link).toHaveAttribute("tabindex", "-1");
  fireEvent.click(link);
  expect(onClick).not.toHaveBeenCalled();
});

test("增强 Button 的 ref 指向实际按钮和链接节点", () => {
  const buttonRef = createRef<HTMLButtonElement>();
  const anchorRef = createRef<HTMLAnchorElement>();
  const view = render(<Button ref={buttonRef}>保存</Button>);

  expect(buttonRef.current).toBe(screen.getByRole("button", { name: "保存" }));
  view.rerender(
    <Button href="/detail" ref={anchorRef}>
      详情
    </Button>,
  );
  expect(anchorRef.current).toBe(screen.getByRole("link", { name: "详情" }));
});
