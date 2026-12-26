import { MultiSelect } from "@nyaapet/ui";

export default function Example() {
  return (
    <MultiSelect<string[]>
      aria-label="颜色"
      mode="multiple"
      placeholder="选择颜色"
      allowClear
      defaultValue={["海蓝", "松绿"]}
      options={["海蓝", "松绿", "月白", "杏黄"].map((value) => ({
        value,
        label: value,
      }))}
    />
  );
}
