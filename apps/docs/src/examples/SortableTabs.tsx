import { SortableTabs } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [tabs, setTabs] = useState([
    { key: "map", label: "地图", children: "雾湾与枫桥的步行路线。" },
    { key: "notes", label: "笔记", children: "沿途有两处观景点。" },
    { key: "photos", label: "照片", children: "落日下的海岸灯塔。" },
  ]);
  return <SortableTabs variant="pill" items={tabs} onReorder={setTabs} />;
}
