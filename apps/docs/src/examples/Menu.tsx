import { useState } from "react";
import { Menu } from "@nyaapet/ui";
const items = ["全部文件", "收藏夹", "最近打开"].map((label) => ({
  label,
  key: label,
}));
export default function Example() {
  const [current, select] = useState("全部文件");
  return (
    <Menu
      aria-label="文件范围"
      mode="vertical"
      selectedKeys={[current]}
      items={items}
      onClick={({ key }) => select(key)}
    />
  );
}
