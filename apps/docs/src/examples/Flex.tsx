import { Button, Flex, Tag } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [vertical, setVertical] = useState(false);
  return (
    <Flex gap="middle" align="center" wrap>
      <Flex gap="small" vertical={vertical} wrap>
        <Tag>晨光</Tag>
        <Tag>午后</Tag>
        <Tag>黄昏</Tag>
      </Flex>
      <Button
        type="button"
        variant="ghost"
        onClick={() => setVertical(!vertical)}
      >
        {vertical ? "改为横排" : "改为竖排"}
      </Button>
    </Flex>
  );
}
