import { useId } from "react";
import { App, Button, Space } from "@nyaapet/ui";

export default function Example() {
  return (
    <App>
      <MessageButtons />
    </App>
  );
}

function MessageButtons() {
  const { message } = App.useApp();
  const key = useId();
  return (
    <Space>
      <Button
        type="button"
        onClick={() =>
          message.open({ key, type: "info", content: "正在整理文件" })
        }
      >
        显示提示
      </Button>
      <Button
        type="button"
        onClick={() =>
          message.open({ key, type: "success", content: "文件整理完成" })
        }
      >
        更新提示
      </Button>
    </Space>
  );
}
