import { Card, Flex, Segmented, SplitPane } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [side, setSide] = useState<"start" | "end">("start");
  return (
    <Flex vertical gap="middle">
      <Flex>
        <Segmented
          aria-label="辅助栏位置"
          value={side}
          options={[
            { value: "start", label: "左侧" },
            { value: "end", label: "右侧" },
          ]}
          onChange={setSide}
        />
      </Flex>
      <SplitPane side={side} aside={<Card title="目录">海岸地图.svg</Card>}>
        <Card title="文件详情">矢量图形 · 8 KB</Card>
      </SplitPane>
    </Flex>
  );
}
