import { Checkbox } from "@nyaapet/ui";

export default function Example() {
  return (
    <Checkbox.Group
      role="group"
      aria-label="显示列"
      options={["名称", "大小", "日期"]}
      defaultValue={["名称", "大小"]}
    />
  );
}
