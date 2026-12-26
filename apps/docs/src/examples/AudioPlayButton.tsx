import { AudioPlayButton, Space } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [requests, setRequests] = useState(0);
  return (
    <Space wrap>
      <AudioPlayButton
        label="模拟播放"
        hint="记录播放请求"
        onPlay={() => setRequests((n) => n + 1)}
      />
      <span role="status">播放请求 {requests} 次</span>
    </Space>
  );
}
