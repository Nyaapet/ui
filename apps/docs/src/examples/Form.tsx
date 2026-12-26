import { useId, useState } from "react";
import { Button, Form, TextInput } from "@nyaapet/ui";

export default function Example() {
  const name = useId();
  const [saved, setSaved] = useState("");
  return (
    <Form<{ title: string }>
      name={name}
      layout="vertical"
      onFinish={({ title }) => setSaved(title.trim())}
      onValuesChange={() => setSaved("")}
    >
      <Form.Item
        label="文件名"
        name="title"
        rules={[{ required: true, whitespace: true, message: "请输入文件名" }]}
      >
        <TextInput placeholder="输入文件名" maxLength={30} allowClear />
      </Form.Item>
      <Button type="submit" variant="primary">
        保存名称
      </Button>
      {saved && <p role="status">已保存「{saved}」</p>}
    </Form>
  );
}
