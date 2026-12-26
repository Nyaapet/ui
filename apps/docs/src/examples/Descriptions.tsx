import { Descriptions } from "@nyaapet/ui";

export default function Example() {
  return (
    <Descriptions
      bordered
      column={2}
      items={[
        { key: "filename", label: "文件名", children: "海岸地图.svg" },
        { key: "size", label: "大小", children: "8 KB" },
        { key: "folder", label: "文件夹", children: "旅行 / 雾湾", span: 2 },
      ]}
    />
  );
}
