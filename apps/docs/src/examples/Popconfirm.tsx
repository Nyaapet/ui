import { useState } from "react";
import { Button, Popconfirm } from "@nyaapet/ui";

export default function Example() {
  const [pinned, setPinned] = useState(false);
  const action = pinned ? "取消置顶" : "置顶";
  return (
    <Popconfirm
      title={pinned ? "取消此文件的置顶？" : "置顶此文件？"}
      okText={action}
      cancelText="返回"
      onConfirm={() => setPinned(!pinned)}
    >
      <Button type="button">{action}</Button>
    </Popconfirm>
  );
}
