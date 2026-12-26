import { useState } from "react";
import { Button, Dropdown } from "@nyaapet/ui";

export default function Example() {
  const [order, setOrder] = useState("按名称");
  return (
    <Dropdown
      trigger={["click"]}
      menu={{
        items: ["按名称", "按更新时间", "按创建时间"].map((label) => ({
          label,
          key: label,
        })),
        selectedKeys: [order],
        selectable: true,
        onClick: ({ key }) => setOrder(key),
      }}
    >
      <Button type="button">
        {order} <span aria-hidden="true">▾</span>
      </Button>
    </Dropdown>
  );
}
