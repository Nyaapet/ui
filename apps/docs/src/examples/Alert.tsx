import { Alert, Button } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [ok, set] = useState(false);
  return (
    <Alert
      showIcon
      type={ok ? "success" : "error"}
      title={ok ? "文件夹已打开" : "文件夹打开失败"}
      action={
        <Button type="button" onClick={() => set(!ok)}>
          {ok ? "模拟失败" : "重试"}
        </Button>
      }
    />
  );
}
