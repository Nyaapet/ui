import { useState } from "react";
import {
  FilterActions,
  FilterForm,
  Form,
  MultiSelect,
  Space,
  TextInput,
} from "@nyaapet/ui";
type Fields = { keyword?: string; kind: string };
const initial = { kind: "全部" };
export default function Example() {
  const [form] = Form.useForm<Fields>();
  const [query, apply] = useState<Fields>(initial);
  return (
    <Space orientation="vertical">
      <FilterForm
        form={form}
        initialValues={initial}
        onFinish={apply}
        actions={
          <FilterActions
            submitLabel="搜索"
            resetLabel="重置"
            onReset={() => {
              form.resetFields();
              apply(initial);
            }}
          />
        }
      >
        <Form.Item name="keyword" label="关键词">
          <TextInput allowClear placeholder="输入文件名" />
        </Form.Item>
        <Form.Item name="kind" label="类型">
          <MultiSelect
            options={["全部", "文档", "图片"].map((value) => ({
              label: value,
              value,
            }))}
          />
        </Form.Item>
      </FilterForm>
      <output>
        当前条件 · {query.kind}
        {query.keyword?.trim() && " / " + query.keyword.trim()}
      </output>
    </Space>
  );
}
