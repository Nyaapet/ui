import { useEffect, useState } from "react";
import { Button, Modal, pendingModalProps } from "@nyaapet/ui";
export default function Example() {
  const [open, show] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => {
      setBusy(false);
      setSaved(true);
      show(false);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [busy]);
  return (
    <>
      <Button type="button" onClick={() => show(true)}>
        更改显示设置
      </Button>
      {saved && <p role="status">当前视图已设为默认视图</p>}
      <Modal
        title="应用显示设置"
        open={open}
        okText="应用"
        cancelText="取消"
        {...pendingModalProps(busy)}
        onOk={() => setBusy(true)}
        onCancel={() => show(false)}
      >
        {busy ? "正在应用设置…" : "将当前视图设为默认视图。"}
      </Modal>
    </>
  );
}
