import { Alert, Button, RetryAlert } from "@nyaapet/ui";
import { useState } from "react";
export default function Example() {
  const [loaded, setLoaded] = useState(false);
  return loaded ? (
    <Alert
      type="success"
      showIcon
      title="文件夹已打开"
      action={
        <Button type="button" onClick={() => setLoaded(false)}>
          重新演示
        </Button>
      }
    />
  ) : (
    <RetryAlert
      title="文件夹打开失败"
      description="请重试以读取文件列表。"
      showIcon
      retryLabel="重新加载"
      retrySize="small"
      onRetry={() => setLoaded(true)}
    />
  );
}
