import { Button, Space, Spin } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [loading, set] = useState(false);
  return (
    <Space>
      {loading && <Spin description="加载中" />}
      <Button type="button" onClick={() => set(!loading)}>
        {loading ? "停止加载" : "开始加载"}
      </Button>
    </Space>
  );
}
