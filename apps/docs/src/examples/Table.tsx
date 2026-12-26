import { Table } from "@nyaapet/ui";

const files = [
  { id: "map", name: "山间地图.png", size: 256 },
  { id: "notes", name: "旅行笔记.txt", size: 12 },
  { id: "colors", name: "春日色卡.png", size: 128 },
  { id: "list", name: "出行清单.txt", size: 8 },
];

export default function Example() {
  return (
    <Table
      caption="文件列表"
      rowKey="id"
      dataSource={files}
      pagination={{ pageSize: 2, showSizeChanger: false }}
      rowSelection={{
        preserveSelectedRowKeys: true,
        getCheckboxProps: (file) => ({ "aria-label": "选择" + file.name }),
      }}
      columns={[
        { title: "文件名", dataIndex: "name" },
        {
          title: "大小",
          dataIndex: "size",
          sorter: (left, right) => left.size - right.size,
          render: (_, file) => file.size + " KB",
        },
      ]}
    />
  );
}
