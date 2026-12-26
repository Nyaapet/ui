import { useState } from "react";
import { Space, Switch } from "@nyaapet/ui";

export default function Example() {
  const [value, set] = useState(true);
  return (
    <Space>
      接收提醒
      <Switch aria-label="接收提醒" checked={value} onChange={set} />
    </Space>
  );
}
