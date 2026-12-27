import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, beforeEach } from "vitest";
import { App } from "./App";

beforeEach(() => {
  history.replaceState(null, "", "/");
  localStorage.clear();
});

test("搜索后打开输入框示例，切换明暗保留输入，重置示例", async () => {
  const user = userEvent.setup();
  render(<App />);
  const search = screen.getByRole("searchbox");
  await user.type(search, "input");
  expect(screen.queryByRole("link", { name: /Button/ })).toBeNull();
  await user.click(screen.getByRole("link", { name: "Input 输入框" }));
  await waitFor(() => expect(location.hash).toBe("#input"));
  const input = await screen.findByRole("textbox", { name: "文件名" });
  await user.type(input, "项目");
  await user.click(screen.getByRole("button", { name: "深色" }));
  expect((input as HTMLInputElement).value).toBe("项目");
  await user.click(screen.getByRole("button", { name: "重置示例" }));
  expect(
    (screen.getByRole("textbox", { name: "文件名" }) as HTMLInputElement).value,
  ).toBe("");
});
test("调整属性后复制的示例含公开入口和当前属性", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("switch", { name: "禁用" }));
  expect(
    (screen.getByRole("button", { name: "主要按钮" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  await user.click(screen.getByRole("button", { name: "复制代码" }));
  const text = await navigator.clipboard.readText();
  expect(text).toContain('from "@nyaapet/ui"');
  expect(text).toContain("disabled");
  expect(text).toContain("@nyaapet/ui/styles.css");
});
test("无结果时仍可用键盘清除搜索，切换到主题页", async () => {
  render(<App />);
  const search = screen.getByRole("searchbox");
  fireEvent.change(search, { target: { value: "zzz" } });
  expect(screen.queryByText("没有匹配的文档")).toBeTruthy();
  fireEvent.keyDown(search, { key: "Escape" });
  expect(screen.getByRole("link", { name: "Select 选择器" })).toBeTruthy();
  fireEvent.click(screen.getByRole("link", { name: "主题定制" }));
  expect(await screen.findByRole("heading", { name: "主题定制" })).toBeTruthy();
});

test("前置图标示例只需组件库即可使用", async () => {
  history.replaceState(null, "", "#input");
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole("switch", { name: "前置图标" }));
  await user.click(screen.getByRole("button", { name: "复制代码" }));
  const text = await navigator.clipboard.readText();
  expect(text).toContain("leadingIcon=");
  expect(text).not.toContain("lucide-react");
});

test("按英文名搜索新控件并打开完整示例", async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.type(screen.getByRole("searchbox"), "datepicker");
  await user.click(screen.getByRole("link", { name: /DatePicker/ }));
  expect(
    await screen.findByRole("heading", { name: /DatePicker/ }),
  ).toBeInTheDocument();
  expect(
    await screen.findByRole("button", { name: "复制代码" }),
  ).toBeInTheDocument();
});

test("Catalog 预览工具使用库内选择器和按钮", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "#textinput");
  render(<App />);
  const density = await screen.findByRole("combobox", { name: "预览密度" });
  expect(density).toHaveClass("ny-select");
  expect(density.tagName).toBe("BUTTON");
  await user.click(screen.getByRole("button", { name: "重置示例" }));
  expect(screen.getByRole("button", { name: "重置示例" })).toHaveClass(
    "ny-button",
  );
});

test("Playground 属性控件使用库内 Switch、Slider 和 Select", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "#theme");
  render(<App />);
  const radius = screen.getByRole("slider", { name: /圆角/ });
  expect(radius.closest(".ny-ui-slider")).not.toBeNull();
  expect(radius.tagName).not.toBe("INPUT");
  const density = screen.getByRole("combobox");
  expect(density).toHaveClass("ny-select");
  expect(density.tagName).toBe("BUTTON");

  history.replaceState(null, "", "#button");
  render(<App />);
  const disabled = await screen.findByRole("switch", { name: "禁用" });
  expect(disabled).toHaveClass("ny-ui-switch");
  await user.click(disabled);
  expect(disabled).toHaveAttribute("data-state", "checked");
});

test("Playground 属性面板继承当前 Theme 作用域", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "#theme");
  render(<App />);
  const settings = document.querySelector(".settings");
  expect(settings?.closest(".ny-theme")).not.toBeNull();
  await user.click(screen.getByRole("button", { name: "深色" }));
  expect(settings?.closest(".ny-theme")).toHaveAttribute("data-mode", "dark");
});

test("Catalog 预览工具继承示例 Theme 作用域", async () => {
  const user = userEvent.setup();
  history.replaceState(null, "", "#textinput");
  render(<App />);
  const frame = await screen.findByText("实时预览");
  const theme = frame.closest(".example-frame")?.closest(".ny-theme");
  expect(theme).not.toBeNull();
  await user.click(screen.getByRole("button", { name: "深色" }));
  expect(theme).toHaveAttribute("data-mode", "dark");
});

test("FloatingPanel 示例默认展示可见浮窗", async () => {
  history.replaceState(null, "", "#floatingpanel");
  render(<App />);
  expect(await screen.findByRole("dialog", { name: "临时笔记" })).toBeVisible();
});

test("FileDropZone 示例展示可见文件操作提示", async () => {
  history.replaceState(null, "", "#filedropzone");
  render(<App />);
  expect(await screen.findByText("拖放文件或粘贴到这里")).toBeInTheDocument();
});

test("FilePicker 示例展示带图标的文件操作按钮", async () => {
  history.replaceState(null, "", "#filepicker");
  render(<App />);
  const button = await screen.findByRole("button", { name: "选择文件" });
  expect(button.querySelector("svg")).not.toBeNull();
});

test("Button 页面展示超长文案样例", async () => {
  history.replaceState(null, "", "#button");
  render(<App />);

  expect(await screen.findByTestId("button-long-label")).toHaveTextContent(
    "这是一个用于验证窄屏换行和触控区域的超长按钮文案示例",
  );
});
