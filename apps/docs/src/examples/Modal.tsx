import { useState } from "react";
import { Button, Modal, Space, TextInput } from "@nyaapet/ui";

export default function Example() {
  const [name, save] = useState("海边日记");
  const [draft, edit] = useState<string>();
  return (
    <Space wrap>
      <span>{name}</span>
      <Button type="button" onClick={() => edit(name)}>
        编辑文件名
      </Button>
      <Modal
        title="编辑文件名"
        width={480}
        open={draft !== undefined}
        okText="应用"
        okButtonProps={{ disabled: !draft?.trim() }}
        onCancel={() => edit(undefined)}
        onOk={() => {
          if (draft?.trim()) {
            save(draft.trim());
            edit(undefined);
          }
        }}
      >
        <TextInput
          aria-label="名称"
          value={draft ?? ""}
          onChange={(e) => edit(e.target.value)}
          maxLength={20}
        />
      </Modal>
    </Space>
  );
}
