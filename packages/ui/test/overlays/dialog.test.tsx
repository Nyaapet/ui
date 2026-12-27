import { StrictMode, useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi, onTestFinished } from "vitest";
import { Drawer, Modal, pendingModalProps } from "../../src/overlays/dialog.js";

it("抽屉在标题旁展示作用范围，完成与关闭共用一次退出回调", () => {
  const close = vi.fn();
  render(
    <Drawer
      open
      title="文件详情"
      titleNote="已保存"
      closeText="完成"
      onClose={close}
    >
      内容
    </Drawer>,
  );
  expect(screen.getByRole("dialog", { name: "文件详情 已保存" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "关闭" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "完成" }));
  expect(close).toHaveBeenCalledOnce();
});

it("Modal 默认居中，Drawer 默认使用全高侧栏布局", () => {
  render(
    <>
      <Modal open title="居中窗口">
        内容
      </Modal>
      <Drawer open title="全高侧栏">
        内容
      </Drawer>
    </>,
  );
  expect(document.querySelector(".ny-ui-modal-centered")).not.toBeNull();
  expect(document.querySelector(".ny-ui-drawer-fill")).not.toBeNull();
});

it("弹层尺寸应用于面板，定位容器保持全屏", () => {
  const view = render(
    <Modal open title="尺寸测试" width={420} height={320}>
      内容
    </Modal>,
  );
  const wrapper = document.querySelector<HTMLElement>(".ny-ui-modal-wrap");
  const panel = document.querySelector<HTMLElement>(".ny-ui-modal-container");
  expect(wrapper?.style.width).toBe("");
  expect(wrapper?.style.height).toBe("");
  expect(panel?.style.width).toBe("420px");
  expect(panel?.style.height).toBe("320px");
  view.unmount();
});

it("Modal Tab 焦点在内容范围内循环", async () => {
  render(
    <Modal open title="焦点测试" footer={null}>
      <button>第一个</button>
      <button>最后一个</button>
    </Modal>,
  );
  const dialog = screen.getByRole("dialog", { name: "焦点测试" });
  const close = screen.getByRole("button", { name: "关闭" });
  const last = screen.getByRole("button", { name: "最后一个" });
  await waitFor(() => expect(close).toHaveFocus());
  last.focus();
  fireEvent.keyDown(dialog, { key: "Tab" });
  expect(close).toHaveFocus();
  fireEvent.keyDown(dialog, { key: "Tab", shiftKey: true });
  expect(last).toHaveFocus();
});

it("没有 Theme 宿主时也锁定并恢复页面滚动", async () => {
  const view = render(
    <Modal open title="页面锁定">
      内容
    </Modal>,
  );
  await waitFor(() =>
    expect(getComputedStyle(document.body).overflowY).toBe("hidden"),
  );
  view.unmount();
  expect(getComputedStyle(document.body).overflowY).not.toBe("hidden");
});

it("自定义操作可接管抽屉退出，取消不会触发完成或底部保存", () => {
  const close = vi.fn();
  const cancel = vi.fn();
  const save = vi.fn();
  render(
    <Drawer
      open
      title="编辑"
      closable={false}
      mask={{ closable: false }}
      onClose={close}
      extra={<button onClick={cancel}>取消</button>}
      footer={<button onClick={save}>保存</button>}
    >
      <input aria-label="名称" />
    </Drawer>,
  );
  expect(screen.queryByRole("button", { name: "关闭" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "取消" }));
  expect(cancel).toHaveBeenCalledOnce();
  expect(close).not.toHaveBeenCalled();
  expect(save).not.toHaveBeenCalled();
});

it.each(["modal", "drawer"] as const)(
  "%s 默认使用中文关闭名称并触发回调",
  (kind) => {
    const close = vi.fn();
    render(
      kind === "modal" ? (
        <Modal open title="详情" onCancel={close}>
          内容
        </Modal>
      ) : (
        <Drawer open title="详情" onClose={close}>
          内容
        </Drawer>
      ),
    );
    const button = screen.getByRole("button", { name: "关闭" });
    fireEvent.click(button);
    expect(close).toHaveBeenCalledOnce();
  },
);
it("弹窗保留调用方提供的关闭名称及隐藏关闭按钮设置", () => {
  const view = render(
    <Modal open title="详情" closable={{ "aria-label": "关闭条目详情" }}>
      内容
    </Modal>,
  );
  expect(
    screen.getByRole("button", { name: "关闭条目详情" }),
  ).toBeInTheDocument();
  view.rerender(
    <Modal open title="详情" closable={false}>
      内容
    </Modal>,
  );
  expect(
    screen.queryByRole("button", { name: /关闭/ }),
  ).not.toBeInTheDocument();
});

it("提交中同时锁定弹窗的退出方式，恢复后仍由页面决定能否确认", () => {
  const cancel = vi.fn();
  const renderModal = (busy: boolean) => (
    <Modal
      open
      title="修改名称"
      cancelText="返回"
      okText="保存"
      onCancel={cancel}
      okButtonProps={{ disabled: true }}
      {...pendingModalProps(busy)}
    >
      内容
    </Modal>
  );
  const view = render(renderModal(true));
  const back = () => screen.getByRole("button", { name: "返回" });
  expect(back()).toBeDisabled();
  fireEvent.click(back());
  fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape", keyCode: 27 });
  expect(cancel).not.toHaveBeenCalled();
  view.rerender(renderModal(false));
  expect(screen.getByRole("button", { name: "保存" })).toBeDisabled();
  fireEvent.click(back());
  expect(cancel).toHaveBeenCalledOnce();
});

it("直接卸载嵌套弹层时逐级回焦，不影响原列表的滚动位置", async () => {
  function Example() {
    const [drawer, show] = useState(false);
    const [modal, edit] = useState(false);
    return (
      <>
        <button onClick={() => show(true)}>查看</button>
        {drawer && (
          <Drawer open title="详情">
            <button onClick={() => edit(true)}>修改</button>
            {modal && (
              <Modal open title="确认">
                <button onClick={() => edit(false)}>暂不修改</button>
              </Modal>
            )}
            <button onClick={() => show(false)}>返回列表</button>
          </Drawer>
        )}
      </>
    );
  }
  render(
    <StrictMode>
      <Example />
    </StrictMode>,
  );
  const click = (b: HTMLElement) => {
    b.focus();
    fireEvent.click(b);
  };
  const view = screen.getByRole("button", { name: "查看" });
  click(view);
  const change = await screen.findByRole("button", { name: "修改" });
  click(change);
  click(await screen.findByRole("button", { name: "暂不修改" }));
  await waitFor(() => expect(change).toHaveFocus());
  const restore = vi.spyOn(view, "focus");
  click(screen.getByRole("button", { name: "返回列表" }));
  await waitFor(() => expect(view).toHaveFocus());
  expect(restore).toHaveBeenCalledWith({ preventScroll: true });
});

it.each(["指定焦点", "关闭回焦", "无蒙层", "触发器卸载"] as const)(
  "直接卸载时尊重%s",
  async (mode) => {
    const example = (open: boolean, disabled = false) => (
      <>
        {!disabled && <button>入口</button>}
        <button>目标</button>
        {open && (
          <Modal
            open
            mask={mode !== "无蒙层"}
            focusTriggerAfterClose={mode !== "关闭回焦"}
            title="详情"
          >
            <button>面板内</button>
          </Modal>
        )}
      </>
    );
    const v = render(example(false));
    const opener = screen.getByText("入口");
    opener.focus();
    const restore = vi.spyOn(opener, "focus");
    v.rerender(example(true));
    screen.getByText("面板内").focus();
    v.rerender(example(false, mode === "触发器卸载"));
    if (mode === "指定焦点") screen.getByText("目标").focus();
    await Promise.resolve();
    expect(restore).not.toHaveBeenCalled();
  },
);

it("关闭内层抽屉后，Escape 作用于父对话框，抽屉保留可更新的内容", async () => {
  // 开发模式下每个浮层使用独立 ID，测试模式的默认固定 ID 无法区分嵌套层级。
  vi.stubEnv("NODE_ENV", "development");
  onTestFinished(() => {
    vi.unstubAllEnvs();
  });
  const cancel = vi.fn(),
    close = vi.fn();
  function Dialogs({ open, details }: { open: boolean; details: boolean }) {
    return (
      <Modal open title="外层" onCancel={cancel}>
        <button>外层操作</button>
        <Drawer open={open} title="内层" onClose={close}>
          <input aria-label="草稿" defaultValue="原始内容" />
          {details && <span>额外说明</span>}
        </Drawer>
      </Modal>
    );
  }
  const ui = render(<Dialogs open={false} details />);
  ui.rerender(<Dialogs open details />);
  const draft = await screen.findByLabelText("草稿");
  fireEvent.change(draft, { target: { value: "用户修改" } });
  ui.rerender(<Dialogs open={false} details />);
  await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
  fireEvent.keyDown(screen.getByRole("button", { name: "外层操作" }), {
    key: "Escape",
    code: "Escape",
    keyCode: 27,
  });
  expect(cancel).toHaveBeenCalledTimes(1);
  expect(close).not.toHaveBeenCalled();
  ui.rerender(<Dialogs open={false} details={false} />);
  expect(screen.queryByText("额外说明")).toBeNull();
  ui.rerender(<Dialogs open details={false} />);
  expect(await screen.findByLabelText("草稿")).toHaveValue("用户修改");
});

it.each(["footer", "extra", "title", "titleNote"] as const)(
  "隐藏时及时卸载 %s 插槽中已移除的弹层",
  async (slot) => {
    const view = (open: boolean) => (
      <Drawer
        open={open}
        {...{
          [slot]: open ? (
            <Modal open title="隶属弹窗">
              <span>编辑内容</span>
            </Modal>
          ) : null,
        }}
      >
        正文
      </Drawer>
    );
    const ui = render(view(true));
    expect(await screen.findByText("编辑内容")).toBeVisible();
    ui.rerender(view(false));
    await waitFor(() => expect(screen.queryByText("编辑内容")).toBeNull(), {
      timeout: 450,
    });
  },
);

it.each(["容器", "其他操作"] as const)(
  "子弹窗卸载时父层先聚焦%s，回焦到合适的位置",
  async (mode) => {
    const scene = (open: boolean) => (
      <div role="dialog" aria-label="父层" tabIndex={-1}>
        <button>触发</button>
        <button>其他操作</button>
        {open && (
          <Modal open title="子层">
            <input aria-label="输入" />
          </Modal>
        )}
      </div>
    );
    const view = render(scene(false));
    const opener = screen.getByText("触发");
    const other = screen.getByText("其他操作");
    const parent = screen.getByRole("dialog", { name: "父层" });
    opener.focus();
    view.rerender(scene(true));
    screen.getByLabelText("输入").focus();
    const recenter = vi.spyOn(opener, "focus");
    view.rerender(scene(false));
    // 还原父层在本次提交后、子层的微任务回焦前接管焦点的顺序。
    (mode === "容器" ? parent : other).focus();
    await Promise.resolve();
    if (mode === "容器") {
      expect(opener).toHaveFocus();
      expect(recenter).toHaveBeenCalledWith({ preventScroll: true });
    } else {
      expect(other).toHaveFocus();
      expect(recenter).not.toHaveBeenCalled();
    }
  },
);
