import { Tabs } from "@nyaapet/ui";

export default function Example() {
  return (
    <Tabs
      variant="pill"
      items={[
        { key: "recent", label: "最近", children: "海岸地图.svg" },
        { key: "saved", label: "收藏", children: "灯塔速写.png" },
      ]}
    />
  );
}
