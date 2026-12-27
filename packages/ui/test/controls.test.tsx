import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { test, expect, vi } from "vitest";
import { Button, Input, MultiSelect, Select, Theme } from "../src/index.js";
import { Input as FormInput } from "../src/forms/Input.js";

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

test("搜索按钮使用可访问名称，即使调用方提供自定义图标", () => {
  render(<FormInput.Search enterButton={<span aria-hidden="true">⌕</span>} />);
  expect(screen.getByRole("button", { name: "搜索" })).toBeInTheDocument();
});

test("多选下拉点击外部关闭并保留已选值", async () => {
  const user = userEvent.setup();
  render(
    <>
      <Input />
      <MultiSelect
        aria-label="标签"
        options={[{ value: "one", label: "一" }]}
      />
      <button type="button">外部</button>
    </>,
  );
  const trigger = screen.getByRole("combobox", { name: "标签" });
  await user.click(trigger);
  expect(trigger).toHaveAttribute("aria-expanded", "true");
  await user.click(screen.getByRole("option", { name: "一" }));
  expect(trigger).toHaveTextContent("一");
  await user.click(screen.getByRole("button", { name: "外部" }));
  expect(trigger).toHaveAttribute("aria-expanded", "false");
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

test("选择器打开和关闭时通知外部状态", async () => {
  const user = userEvent.setup();
  const changes: boolean[] = [];
  render(
    <Select
      aria-label="状态"
      options={[{ value: "ready", label: "就绪" }]}
      onOpenChange={(open) => changes.push(open)}
    />,
  );
  const trigger = screen.getByRole("combobox", { name: "状态" });
  await user.click(trigger);
  expect(await screen.findByRole("listbox")).toBeVisible();
  await user.keyboard("{Escape}");
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(changes).toEqual([true, false]);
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

test("重新允许清空时尊重非受控输入和表单重置后的实际值", async () => {
  const user = userEvent.setup();
  const view = (allow: boolean) => (
    <form>
      <Input allowClear={allow} />
      <button type="reset">重置</button>
    </form>
  );
  const { rerender } = render(view(false));
  const field = screen.getByRole("textbox") as HTMLInputElement;
  await user.type(field, "abc");
  rerender(view(true));
  expect(screen.queryByRole("button", { name: "清空" })).not.toBeNull();
  await user.keyboard("{Escape}");
  expect(field.value).toBe("");
  await user.type(field, "xyz");
  rerender(view(false));
  await user.click(screen.getByText("重置"));
  rerender(view(true));
  expect(screen.queryByRole("button", { name: "清空" })).toBeNull();
});

test("非受控菜单没有初始选项时，原生表单重置返回空字符串", async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(
    <form>
      <Select
        name="season"
        aria-label="季节"
        options={options}
        onChange={change}
      />
      <button type="reset">重置</button>
    </form>,
  );
  await user.click(screen.getByRole("combobox", { name: "季节" }));
  await user.click(await screen.findByRole("option", { name: "春" }));
  expect(change).toHaveBeenCalledWith("spring");
  await user.click(screen.getByText("重置"));
  await waitFor(() => expect(change).toHaveBeenLastCalledWith(""));
});

test.each([true, false])(
  "移除当前选项后不提交其他项，必填校验失败，受控 = %s",
  async (controlled) => {
    const view = (items: typeof options) => (
      <form aria-label="选项">
        <Select
          name="season"
          required
          aria-label="季节"
          {...(controlled ? { value: "fall" } : { defaultValue: "fall" })}
          options={items}
        />
      </form>
    );
    const { rerender } = render(view(options));
    const form = screen.getByRole("form") as HTMLFormElement;
    await waitFor(() => expect(new FormData(form).get("season")).toBe("fall"));
    rerender(view(options.slice(0, 1)));
    expect(screen.getByRole("combobox", { name: "季节" }).textContent).toBe("");
    expect(new FormData(form).get("season")).toBe("");
    expect(form.checkValidity()).toBe(false);
  },
);

test("服务端输出包含已选择的文本", async () => {
  const { renderToString } = await import("react-dom/server");
  const html = renderToString(<Select options={options} defaultValue="fall" />);
  expect(html.split("</button>")[0]).toContain("秋");
});

test.each([{ initial: [] }, { initial: options.slice(0, 1) }])(
  "晚到的选项恢复原始默认值，重置后显示与提交一致，初始列表 %#",
  async ({ initial }) => {
    const user = userEvent.setup();
    const change = vi.fn();
    const view = (items: typeof options) => (
      <form aria-label="表单">
        <Select
          name="season"
          aria-label="季节"
          defaultValue="fall"
          options={items}
          onChange={change}
        />
        <button type="reset">重置</button>
      </form>
    );
    const { rerender } = render(view(initial));
    const form = screen.getByRole("form") as HTMLFormElement;
    rerender(view(options));
    const trigger = screen.getByRole("combobox", { name: "季节" });
    await waitFor(() => expect(new FormData(form).get("season")).toBe("fall"));
    await user.click(trigger);
    await user.click(await screen.findByRole("option", { name: "春" }));
    expect(new FormData(form).get("season")).toBe("spring");
    await user.click(screen.getByText("重置"));
    expect(trigger.textContent).toBe("秋");
    expect(change).toHaveBeenLastCalledWith("fall");
    expect(new FormData(form).get("season")).toBe("fall");
  },
);
