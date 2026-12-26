import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Form, Input } from "../../src/forms/index.js";
import { FilterForm, FilterActions } from "../../src/interactions/index.js";
import { RetryAlert } from "../../src/display/index.js";
import { SearchFilters } from "../../src/interactions/SearchFilters.js";

it("筛选按钮提交当前字段，重置只调用外部处理且保留初始值", async () => {
  const finish = vi.fn();
  const reset = vi.fn();
  function Example() {
    const [form] = Form.useForm<{ q: string }>();
    return (
      <FilterForm
        form={form}
        initialValues={{ q: "默认" }}
        onFinish={finish}
        actions={
          <FilterActions
            submitLabel="查询"
            resetLabel="重置"
            onReset={() => {
              form.resetFields();
              reset();
            }}
          />
        }
      >
        <Form.Item name="q">
          <Input aria-label="关键词" />
        </Form.Item>
      </FilterForm>
    );
  }
  render(<Example />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "中心" } });
  fireEvent.click(screen.getByRole("button", { name: "查询" }));
  await waitFor(() => expect(finish).toHaveBeenCalledWith({ q: "中心" }));
  fireEvent.click(screen.getByRole("button", { name: "重置" }));
  expect(reset).toHaveBeenCalledOnce();
  expect(screen.getByRole("textbox")).toHaveValue("默认");
  expect(finish).toHaveBeenCalledOnce();
});
it("失败提示保留错误原因，重试一次只触发一次回调", () => {
  const retry = vi.fn();
  render(
    <RetryAlert
      title="加载失败"
      description="连接中断"
      retryLabel="重新读取"
      onRetry={retry}
    />,
  );
  expect(screen.getByRole("alert")).toHaveTextContent("连接中断");
  fireEvent.click(screen.getByRole("button", { name: "重新读取" }));
  expect(retry).toHaveBeenCalledOnce();
});

it("高级筛选面板使用展开按钮作为可访问名称来源", () => {
  render(
    <SearchFilters
      expanded={false}
      onToggle={vi.fn()}
      advanced={<span>高级条件</span>}
    >
      <input aria-label="关键词" />
    </SearchFilters>,
  );
  const toggle = screen.getByRole("button", { name: "更多筛选" });
  const panel = document.getElementById(toggle.getAttribute("aria-controls")!);
  expect(panel).toHaveAttribute("aria-labelledby", toggle.id);
});
