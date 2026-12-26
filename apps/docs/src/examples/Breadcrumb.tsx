import { Breadcrumb } from "@nyaapet/ui";

export default function Example() {
  return (
    <Breadcrumb
      aria-label="当前位置"
      items={[
        { title: "文件" },
        { title: "旅行" },
        { title: <span aria-current="page">海岸地图</span> },
      ]}
    />
  );
}
