import { useState } from "react";
import { Drawer, FloatButton } from "@nyaapet/ui";

export default function Example() {
  const [open, set] = useState(false);
  return (
    <div style={{ position: "relative", minHeight: 72 }}>
      <FloatButton
        aria-label="查看快捷键"
        tooltip={{ title: "查看快捷键" }}
        style={{ position: "absolute", inset: "auto 12px 12px auto" }}
        content={<span aria-hidden="true">?</span>}
        onClick={() => set(true)}
      />
      <Drawer title="快捷键" open={open} size={480} onClose={() => set(false)}>
        <p>
          <kbd>Tab</kbd> 切换焦点
        </p>
        <p>
          <kbd>Esc</kbd> 关闭抽屉
        </p>
      </Drawer>
    </div>
  );
}
