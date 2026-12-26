import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { Modal } from "../../src/overlays/dialog.js";
import { Dropdown, Popover, Tooltip } from "../../src/overlays/floating.js";
import { Typography } from "../../src/display/typography.js";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

it("弹窗内用键盘打开菜单，Escape 先关闭菜单并还原焦点，再关闭弹窗", async () => {
  // Headless Portal 在 test 模式给所有浮层分配同一个 ID；嵌套 Escape 必须用真实 ID 顺序验收。
  vi.stubEnv("NODE_ENV", "development");
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  function Host() {
    const [open, setOpen] = useState(true);
    return (
      <Modal
        open={open}
        onCancel={() => setOpen(false)}
        title="编辑条目"
        footer={null}
      >
        <Dropdown
          trigger={["click"]}
          menu={{ items: [{ key: "item", label: "编辑" }] }}
        >
          <button>更多</button>
        </Dropdown>
      </Modal>
    );
  }
  render(<Host />);
  const trigger = screen.getByRole("button", { name: "更多" });
  trigger.focus();
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const item = await screen.findByRole("menuitem", { name: "编辑" });
  await waitFor(() => expect(item).toHaveFocus());
  fireEvent.keyDown(item, { key: "Escape", keyCode: 27 });
  await waitFor(() => expect(screen.queryByRole("menuitem")).toBeNull());
  expect(trigger).toHaveFocus();
  expect(screen.getByRole("dialog", { name: "编辑条目" })).toBeVisible();
  fireEvent.keyDown(trigger, { key: "Escape", keyCode: 27 });
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
});

it("文字节点能作为浮层的实际锚点", async () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  render(
    <Popover trigger="click" content="完整英文名称">
      <Typography.Paragraph>英文名称</Typography.Paragraph>
    </Popover>,
  );
  fireEvent.click(screen.getByText("英文名称"));
  expect(await screen.findByText("完整英文名称")).toBeVisible();
});

it("带标题的 Popover 使用标题作为可访问名称", async () => {
  render(
    <Popover open title="图片格式" content="PNG、JPEG 或 WebP">
      <button>查看格式</button>
    </Popover>,
  );
  expect(await screen.findByRole("group", { name: "图片格式" })).toBeVisible();
});

it("三种浮层都使用库样式命名空间并挂在局部主题内", async () => {
  render(
    <div className="ny-theme" data-testid="theme">
      <Dropdown open menu={{ items: [{ key: "a", label: "操作项" }] }}>
        <button>操作</button>
      </Dropdown>
      <Popover open content="详情内容">
        <button>查看</button>
      </Popover>
      <Tooltip open title="按钮提示">
        <button>帮助</button>
      </Tooltip>
    </div>,
  );
  const host = screen.getByTestId("theme");
  for (const [kind, content] of [
    ["dropdown", "操作项"],
    ["popover", "详情内容"],
    ["tooltip", "按钮提示"],
  ] as const) {
    const node = await screen.findByText(content);
    const container = node.closest(".ny-ui-" + kind);
    expect(container).not.toBeNull();
    expect(host.contains(container)).toBe(true);
  }
});
