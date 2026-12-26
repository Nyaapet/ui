import { Badge, Button, Space } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [count, set] = useState(3);
  return (
    <Space wrap>
      <Badge
        status={count ? "warning" : "success"}
        text={count ? "待处理" : "已完成"}
        count={count}
      />
      <Button type="button" onClick={() => set(count ? count - 1 : 3)}>
        {count ? "完成一项" : "重新开始"}
      </Button>
    </Space>
  );
}
