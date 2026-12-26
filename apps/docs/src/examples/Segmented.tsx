import { useState } from "react";
import { Segmented } from "@nyaapet/ui";

export default function Example() {
  const [value, set] = useState("全部");
  return (
    <Segmented
      aria-label="文件范围"
      variant="surface"
      value={value}
      onChange={set}
      options={["全部", "最近打开", "已收藏"]}
    />
  );
}
