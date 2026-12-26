import { ProgressChecklist } from "@nyaapet/ui";

export default function Example() {
  return (
    <ProgressChecklist
      currentKey="colors"
      items={[
        {
          key: "canvas",
          label: "画布",
          value: "已设置",
          completed: true,
          details: "宽 640 像素，高 480 像素。",
        },
        {
          key: "colors",
          label: "配色",
          value: "2 / 3",
          details: "已选靛蓝和橙黄，还可添加一种颜色。",
        },
        {
          key: "export",
          label: "导出",
          value: "待处理",
          details: "目标格式为 SVG。",
        },
      ]}
    />
  );
}
