import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Image, Tabs } from "../../src/display/disclosure.js";
import { LocaleProvider } from "../../src/locale.js";

it("键盘查看成组材料可切换大图和缩放，离开材料面板会移除预览", async () => {
  const view = render(
    <Image.PreviewGroup>
      <Image src="/spring.jpg" alt="春日花园" />
      <Image src="/lake.jpg" alt="湖面" />
    </Image.PreviewGroup>,
  );
  fireEvent.keyDown(screen.getByRole("button", { name: "春日花园" }), {
    key: "Enter",
  });
  const dialog = await screen.findByRole("dialog");
  expect(within(dialog).getByRole("img", { name: "春日花园" })).toHaveAttribute(
    "src",
    "/spring.jpg",
  );
  fireEvent.keyDown(window, { key: "ArrowRight", keyCode: 39 });
  const second = await within(dialog).findByRole("img", { name: "湖面" });
  expect(second).toHaveAttribute("src", "/lake.jpg");
  const before = second.style.transform;
  fireEvent.click(within(dialog).getByRole("button", { name: "放大" }));
  await waitFor(() => expect(second.style.transform).not.toBe(before));
  view.unmount();
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("预览按钮随语言切换并保留缩放限制和操作", async () => {
  const content = (locale: "en-US" | "zh-Hant") => (
    <LocaleProvider locale={locale}>
      <Image src="/spring.jpg" alt="春日花园" />
    </LocaleProvider>
  );
  const view = render(content("en-US"));
  fireEvent.keyDown(screen.getByRole("button", { name: "春日花园" }), {
    key: "Enter",
  });
  const dialog = await screen.findByRole("dialog");
  expect(
    within(dialog).getByRole("button", { name: "Zoom out" }),
  ).toBeDisabled();
  const image = within(dialog).getByRole("img", { name: "春日花园" });
  const before = image.style.transform;
  view.rerender(content("zh-Hant"));
  fireEvent.click(within(dialog).getByRole("button", { name: "放大" }));
  await waitFor(() => expect(image.style.transform).not.toBe(before));
  expect(
    within(dialog).getByRole("button", { name: "縮小" }),
  ).not.toBeDisabled();
  expect(
    within(dialog).getByRole("button", { name: "水平翻轉" }),
  ).toBeInTheDocument();
});

it("胶囊外观只作用于当前 Tabs，切换外观保留选中项和嵌套标签页", () => {
  const items = [
    { key: "first", label: "基本信息" },
    {
      key: "second",
      label: "简介",
      children: <Tabs items={[{ key: "nested", label: "记录" }]} />,
    },
  ];
  const view = render(<Tabs items={items} />);
  fireEvent.click(screen.getByRole("tab", { name: "简介" }));
  view.rerender(<Tabs variant="pill" items={items} />);
  const selected = screen.getByRole("tab", { name: "简介", selected: true });
  expect(selected.closest(".ny-ui-tabs")).toHaveClass("ny-ui-tabs-pill");
  expect(
    screen.getByRole("tab", { name: "记录" }).closest(".ny-ui-tabs"),
  ).not.toHaveClass("ny-ui-tabs-pill");
  fireEvent.click(screen.getByRole("tab", { name: "基本信息" }));
  expect(
    screen.getByRole("tab", { name: "基本信息", selected: true }),
  ).toBeVisible();
});

it("Tabs 支持方向键切换选中项", async () => {
  const user = userEvent.setup();
  render(
    <Tabs
      items={[
        { key: "first", label: "第一项" },
        { key: "second", label: "第二项" },
      ]}
    />,
  );
  const first = screen.getByRole("tab", { name: "第一项" });
  first.focus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByRole("tab", { name: /第二项$/ })).toHaveFocus();
});

it("Tabs 支持 Home 和 End 跳转并跳过禁用项", async () => {
  const user = userEvent.setup();
  render(
    <Tabs
      items={[
        { key: "first", label: "第一项" },
        { key: "middle", label: "禁用项", disabled: true },
        { key: "last", label: "最后一项" },
      ]}
    />,
  );
  const first = screen.getByRole("tab", { name: "第一项" });
  first.focus();
  await user.keyboard("{End}");
  expect(screen.getByRole("tab", { name: "最后一项" })).toHaveFocus();
  await user.keyboard("{Home}");
  expect(first).toHaveFocus();
});
