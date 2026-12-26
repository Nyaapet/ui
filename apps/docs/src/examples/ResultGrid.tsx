import { ResultGrid } from "@nyaapet/ui";

export default function Example() {
  return (
    <ResultGrid
      aria-label="文件列表"
      rowKey={(file) => file.id}
      rows={[
        { id: "map", name: "海岸地图.svg", size: "8 KB" },
        { id: "notes", name: "路线笔记.txt", size: "2 KB" },
      ]}
      columns={[
        { key: "name", title: "文件名", render: (file) => file.name },
        { key: "size", title: "大小", render: (file) => file.size },
      ]}
    />
  );
}
