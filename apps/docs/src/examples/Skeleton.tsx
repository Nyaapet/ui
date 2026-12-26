import { Button, Flex, Skeleton } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [loading, set] = useState(true);
  return (
    <Flex vertical gap="small">
      {loading ? (
        <Skeleton active paragraph={{ rows: 2 }} />
      ) : (
        <p>海岸地图.svg · 8 KB</p>
      )}
      <div>
        <Button type="button" onClick={() => set(!loading)}>
          {loading ? "显示内容" : "显示骨架"}
        </Button>
      </div>
    </Flex>
  );
}
