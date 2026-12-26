import { useState } from "react";
import { App, Button } from "@nyaapet/ui";

export default function Example() {
  return (
    <App>
      <ConfirmButton />
    </App>
  );
}

function ConfirmButton() {
  const { modal } = App.useApp();
  const [unread, setUnread] = useState(3);
  return unread ? (
    <Button
      type="button"
      onClick={() =>
        modal.confirm({
          title: "将全部消息标为已读？",
          content: `当前有 ${unread} 条未读消息。`,
          width: 480,
          okText: "标为已读",
          cancelText: "取消",
          onOk: () => setUnread(0),
        })
      }
    >
      全部标为已读
    </Button>
  ) : (
    <Button type="button" onClick={() => setUnread(3)}>
      恢复未读状态
    </Button>
  );
}
