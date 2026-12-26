import { ChoiceBar } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [value, set] = useState("all");
  return (
    <ChoiceBar
      label="文件格式"
      value={value}
      onChange={set}
      options={[
        { value: "all", label: "全部" },
        { value: "image", label: "图片", count: 2 },
        { value: "text", label: "文本", count: 0, disabled: true },
      ]}
    />
  );
}
