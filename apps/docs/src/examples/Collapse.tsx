import { Collapse } from "@nyaapet/ui";

export default function Example() {
  return (
    <Collapse
      accordion
      items={[
        { key: "map", label: "地图", children: "从枫桥沿溪步行至雾湾。" },
        { key: "lighthouse", label: "灯塔", children: "灯塔位于栈道尽头。" },
      ]}
    />
  );
}
