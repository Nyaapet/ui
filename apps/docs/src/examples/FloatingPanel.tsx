import { useState } from "react";
import { Button, FloatingPanel, TextInput } from "@nyaapet/ui";
export default function Example() {
  const [open, set] = useState(false);
  return (
    <>
      <Button type="button" onClick={() => set(true)}>
        打开浮窗
      </Button>
      {open && (
        <FloatingPanel title="临时笔记" onClose={() => set(false)}>
          <TextInput.TextArea
            aria-label="笔记内容"
            placeholder="折叠窗口后仍会保留输入"
            rows={4}
          />
        </FloatingPanel>
      )}
    </>
  );
}
