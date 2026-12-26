import { Checkbox, GatedButton, Space } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [selected, setSelected] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <Space wrap>
      <Checkbox
        checked={selected}
        onChange={(event) => {
          setSelected(event.target.checked);
          setCopied(false);
        }}
      >
        海岸地图.svg
      </Checkbox>
      <GatedButton
        type="primary"
        disabled={!selected}
        reason="请先选择文件"
        onClick={() => setCopied(true)}
      >
        创建副本
      </GatedButton>
      {copied && <span role="status">海岸地图（副本）.svg</span>}
    </Space>
  );
}
