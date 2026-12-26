import { CheckListPicker } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [value, set] = useState(["indigo"]);
  return (
    <CheckListPicker
      label="选择颜色"
      value={value}
      onChange={set}
      options={[
        { value: "indigo", label: "靛蓝" },
        { value: "ochre", label: "赭黄" },
        { value: "mint", label: "薄荷绿" },
      ]}
    />
  );
}
