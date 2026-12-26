import { useState } from "react";
import { Checkbox } from "@nyaapet/ui";

export default function Example() {
  const [value, set] = useState(true);
  return (
    <Checkbox checked={value} onChange={(e) => set(e.target.checked)}>
      显示隐藏文件
    </Checkbox>
  );
}
