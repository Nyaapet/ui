import { TextInput } from "@nyaapet/ui";

export default function Example() {
  return (
    <TextInput.TextArea
      aria-label="补充说明"
      placeholder="输入多行说明"
      autoSize={{ minRows: 2, maxRows: 5 }}
      maxLength={200}
      allowClear
    />
  );
}
