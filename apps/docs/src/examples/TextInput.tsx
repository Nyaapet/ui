import { TextInput } from "@nyaapet/ui";

export default function Example() {
  return (
    <TextInput
      aria-label="文件名"
      placeholder="输入文件名"
      allowClear
      maxLength={40}
    />
  );
}
