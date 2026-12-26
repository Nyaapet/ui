import { useEffect } from "react";
import { expect, test, vi } from "vitest";
import { act, render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import {
  Button,
  Input,
  Select,
  Theme,
  ConfigProvider,
  Form,
  Modal,
  Drawer,
  LocaleProvider,
  FloatingPanel,
  Table,
  reorderVisibleRows,
} from "../src/index.js";

test("表单禁用同时作用于基础与组合控件，并可局部覆盖", () => {
  render(
    <Form disabled>
      <Input aria-label="名称" />
      <Select aria-label="种类" options={[]} />
      <Button>提交</Button>
      <ConfigProvider componentDisabled={false}>
        <Button>返回</Button>
      </ConfigProvider>
    </Form>,
  );
  expect(screen.getByRole("textbox")).toBeDisabled();
  expect(screen.getByRole("combobox", { name: "种类" })).toBeDisabled();
  expect(screen.getByText("提交")).toBeDisabled();
  expect(screen.getByText("返回")).toBeEnabled();
});

test("局部主题承接弹窗、抽屉和自定义翻译", async () => {
  const view = (mode: "dark" | "light") => (
    <Theme mode={mode} data-testid="host">
      <LocaleProvider
        locale="zh-Hans"
        overrides={{ "actions.confirm": "应用设置" }}
      >
        <Modal open title="设置">
          <Input defaultValue="文件" />
        </Modal>
        <Drawer open title="侧栏">
          内容
        </Drawer>
      </LocaleProvider>
    </Theme>
  );
  const ui = render(view("dark"));
  const host = screen.getByTestId("host");
  const dialog = (await within(host).findByText("设置")).closest<HTMLElement>(
    '[role="dialog"]',
  )!;
  expect(within(dialog).getByText("应用设置")).toBeInTheDocument();
  expect(
    (await within(host).findByText("侧栏")).closest('[role="dialog"]'),
  ).toBeInTheDocument();
  expect(host).toHaveAttribute("data-appearance", "dark");
  ui.rerender(view("light"));
  expect(host).toHaveAttribute("data-appearance", "light");
  expect(within(host).getByDisplayValue("文件")).toBeInTheDocument();
});

test("浮动面板能安全进行服务端渲染", () => {
  expect(
    renderToString(
      <FloatingPanel title="预览" onClose={() => {}}>
        内容
      </FloatingPanel>,
    ),
  ).toBe("");
});

test("表格通过稳定行标识回传选择，未参与排序的行保持原位", async () => {
  const user = userEvent.setup();
  const data = [
    { id: "a", name: "苹果" },
    { id: "b", name: "香蕉" },
    { id: "c", name: "西瓜" },
  ];
  const change = vi.fn();
  render(
    <Table
      rowKey="id"
      rowSelection={{ onChange: change }}
      dataSource={data}
      columns={[{ title: "名称", dataIndex: "name" }]}
    />,
  );
  const row = screen.getByText("香蕉").closest("tr")!;
  await user.click(within(row).getByRole("checkbox"));
  await waitFor(() => expect(change.mock.calls[0]?.[0]).toEqual(["b"]));
  expect(
    reorderVisibleRows(data, [data[2]!, data[0]!]).map((x) => x.id),
  ).toEqual(["c", "b", "a"]);
});

test("新控件不依赖宿主常用的 ui-* 类名", () => {
  const { container } = render(
    <Form>
      <Form.Item label="角色">
        <Input />
      </Form.Item>
      <Table
        rowKey="id"
        dataSource={[{ id: "a" }]}
        columns={[{ dataIndex: "id", title: "标识" }]}
      />
    </Form>,
  );
  const names = Array.from(container.querySelectorAll("[class]")).flatMap(
    (el) => Array.from(el.classList),
  );
  expect(names.filter((name) => name.startsWith("ui-"))).toEqual([]);
});

test("单选菜单在当前对话框内打开并可提交选择", async () => {
  const user = userEvent.setup();
  render(
    <Theme>
      <Modal open zIndex={2100} title="高层对话框">
        <Select
          aria-label="排序方式"
          options={[{ value: "date", label: "按日期" }]}
        />
      </Modal>
    </Theme>,
  );
  const dialog = await screen.findByRole("dialog", { name: "高层对话框" });
  const trigger = within(dialog).getByRole("combobox", { name: "排序方式" });
  await user.click(trigger);
  const item = await screen.findByRole("option", { name: "按日期" });
  expect(dialog.contains(item)).toBe(true);
  await user.click(item);
  expect(trigger).toHaveTextContent("按日期");
});
test("服务端表格含响应式列时保留固定列，客户端按实际断点切换", () => {
  const view = (
    <Table
      columns={[
        { title: "姓名", dataIndex: "name" },
        { title: "简介", responsive: ["md"], dataIndex: "bio" },
      ]}
      dataSource={[{ key: "k", name: "A", bio: "B" }]}
    />
  );
  const wide = vi.fn(() => true);
  let notify: (() => void) | undefined;
  vi.stubGlobal("matchMedia", undefined);
  try {
    expect(renderToString(view)).toContain("姓名");
    vi.stubGlobal("matchMedia", () => ({
      get matches() {
        return wide();
      },
      addEventListener: (_key: string, fn: () => void) => {
        notify = fn;
      },
      removeEventListener: () => {},
    }));
    render(view);
    expect(screen.getByText("简介")).toBeInTheDocument();
    wide.mockReturnValue(false);
    act(() => notify?.());
    expect(screen.queryByText("简介")).toBeNull();
  } finally {
    vi.unstubAllGlobals();
  }
});

test.each(["Modal", "Drawer", "FloatingPanel"] as const)(
  "主题宿主首次挂载时 %s 的内容只初始化一次",
  async (kind) => {
    const mount = vi.fn(),
      cleanup = vi.fn();
    function Body() {
      useEffect(() => {
        mount();
        return () => {
          cleanup();
        };
      }, []);
      return <div>初始化完成</div>;
    }
    render(
      <Theme mode="dark">
        {kind === "Modal" ? (
          <Modal open title="标题">
            <Body />
          </Modal>
        ) : kind === "Drawer" ? (
          <Drawer open title="标题">
            <Body />
          </Drawer>
        ) : (
          <FloatingPanel onClose={() => {}} title="标题">
            <Body />
          </FloatingPanel>
        )}
      </Theme>,
    );
    expect(await screen.findByText("初始化完成")).toBeInTheDocument();
    expect(mount).toHaveBeenCalledTimes(1);
    expect(cleanup).not.toHaveBeenCalled();
  },
);

test("隐藏的浮窗不抢焦点，展开后焦点进入拖动标题", async () => {
  const view = (hidden: boolean) => (
    <>
      <button>外部入口</button>
      <FloatingPanel hidden={hidden} title="临时笔记" onClose={() => {}}>
        内容
      </FloatingPanel>
    </>
  );
  const ui = render(view(true));
  const outside = screen.getByRole("button", { name: "外部入口" });
  outside.focus();
  expect(outside).toHaveFocus();
  ui.rerender(view(false));
  expect(screen.getByRole("button", { name: "拖动临时笔记" })).toHaveFocus();
});

test("嵌套弹窗各自释放页面滚动锁，允许关闭锁定或无蒙层", async () => {
  const locked = () => getComputedStyle(document.body).overflowY === "hidden";
  const view = (open: boolean, mask: boolean, scrollLock: boolean) => (
    <Theme>
      <Modal open title="外层" scrollLock={scrollLock} mask={mask}>
        <div>内容</div>
      </Modal>
      {open && (
        <Drawer open title="内层">
          内容
        </Drawer>
      )}
    </Theme>
  );
  const { rerender, unmount } = render(view(true, true, true));
  await waitFor(() => expect(locked()).toBe(true));
  rerender(view(false, true, true));
  expect(locked()).toBe(true);
  rerender(view(false, true, false));
  expect(locked()).toBe(false);
  rerender(view(false, false, true));
  expect(locked()).toBe(false);
  rerender(view(true, true, true));
  expect(locked()).toBe(true);
  unmount();
  expect(locked()).toBe(false);
});

test.each(["Modal", "Drawer"] as const)(
  "单选菜单的首次 Escape 不关闭外层 %s",
  async (kind) => {
    const user = userEvent.setup();
    const close = vi.fn();
    const field = (
      <Select aria-label="选项" options={[{ value: "a", label: "选项一" }]} />
    );
    render(
      <Theme>
        {kind === "Modal" ? (
          <Modal open title="窗口" onCancel={close}>
            {field}
          </Modal>
        ) : (
          <Drawer open title="抽屉" onClose={close}>
            {field}
          </Drawer>
        )}
      </Theme>,
    );
    const trigger = await screen.findByRole("combobox", { name: "选项" });
    await user.click(trigger);
    expect(await screen.findByRole("listbox")).toBeVisible();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(close).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(close).toHaveBeenCalledTimes(1);
  },
);
