import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { test, expect, vi } from "vitest";
import { Button, Input, Select, Theme } from "../src/index.js";

test("默认按钮不提交，显式提交只在可操作时生效", async () => {
  const user = userEvent.setup();
  const submit = vi.fn((e) => e.preventDefault());
  render(
    <form onSubmit={submit}>
      <Button>返回</Button>
      <Button loading type="submit">
        处理中
      </Button>
      <Button type="submit">确认</Button>
    </form>,
  );
  await user.click(screen.getByText("返回"));
  await user.click(screen.getByText("处理中"));
  expect(submit).not.toHaveBeenCalled();
  await user.click(screen.getByText("确认"));
  expect(submit).toHaveBeenCalledTimes(1);
});

test("输入法组词期间不清空，Escape 和清空按钮更新受控值并恢复焦点", async () => {
  const user = userEvent.setup();
  function Field() {
    const [val, set] = useState("abc");
    return (
      <Input
        allowClear
        clearLabel="清空内容"
        value={val}
        onChange={(e) => set(e.currentTarget.value)}
      />
    );
  }
  render(<Field />);
  const field = screen.getByRole("textbox") as HTMLInputElement;
  await user.click(field);
  fireEvent.compositionStart(field);
  fireEvent.keyDown(field, { key: "Escape" });
  expect(field.value).toBe("abc");
  fireEvent.compositionEnd(field);
  fireEvent.keyDown(field, { key: "Escape", isComposing: true });
  expect(field.value).toBe("abc");
  await user.keyboard("{Escape}");
  expect(field.value).toBe("");
  await user.type(field, "xyz");
  await user.click(screen.getByRole("button", { name: "清空内容" }));
  expect(field.value).toBe("");
  expect(document.activeElement).toBe(field);
});

test("非受控输入清空后可重置，禁用和只读不允许清空", async () => {
  const user = userEvent.setup();
  render(
    <form>
      <Input defaultValue="初始" allowClear />
      <Input readOnly defaultValue="固定" allowClear />
      <Input disabled defaultValue="无效" allowClear />
      <button type="reset">重置</button>
    </form>,
  );
  const field = screen.getAllByRole("textbox")[0] as HTMLInputElement;
  await user.click(screen.getByRole("button", { name: "清空" }));
  expect(field.value).toBe("");
  await user.click(screen.getByText("重置"));
  expect(field.value).toBe("初始");
  expect(screen.getAllByRole("button", { name: "清空" })).toHaveLength(1);
});

const options = [
  { label: "春", value: "spring" },
  { label: "夏", value: "summer", disabled: true },
  { label: "秋", value: "fall" },
];
test("单选菜单沿用局部主题，跳过禁用项，取消时不修改值", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <Theme mode="dark" data-testid="root">
      <Theme mode="light" data-testid="inner">
        <Select
          aria-label="季节"
          defaultValue="spring"
          options={options}
          onChange={change}
        />
      </Theme>
    </Theme>,
  );
  const trigger = screen.getByRole("combobox", { name: "季节" });
  trigger.focus();
  await user.keyboard("{Enter}");
  const list = await screen.findByRole("listbox");
  expect(screen.getByTestId("inner").contains(list)).toBe(true);
  await user.keyboard("{ArrowDown}{Escape}");
  expect(change).not.toHaveBeenCalled();
  await waitFor(() => expect(document.activeElement).toBe(trigger));
  await user.keyboard("{Enter}");
  await screen.findByRole("listbox");
  await user.keyboard("{ArrowDown}");
  await waitFor(() =>
    expect(document.activeElement?.textContent).toContain("秋"),
  );
  await user.keyboard("{Enter}");
  expect(change).toHaveBeenCalledWith("fall");
  expect(trigger.textContent).toContain("秋");
});

test("主题切换保留输入与焦点，不改变其他区域和全局页面", async () => {
  const view = (mode: "light" | "dark") => (
    <>
      <Theme data-testid="a" mode={mode} accent="#ffff00" radius={14}>
        <Input />
      </Theme>
      <Theme data-testid="b" mode="dark" accent="#007aff" />
    </>
  );
  const { rerender } = render(view("light"));
  const field = screen.getByRole("textbox") as HTMLInputElement;
  await userEvent.type(field, "test");
  const other = screen.getByTestId("b").outerHTML;
  rerender(view("dark"));
  expect(screen.getByTestId("a").getAttribute("data-mode")).toBe("dark");
  expect(screen.getByTestId("b").outerHTML).toBe(other);
  expect(document.activeElement).toBe(field);
  expect(field.value).toBe("test");
  expect(document.body.hasAttribute("data-mode")).toBe(false);
});
