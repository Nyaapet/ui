import { useState } from "react";
import { Button, Drawer } from "@nyaapet/ui";

export default function Example() {
  const [open, set] = useState(false);
  return (
    <>
      <Button type="button" onClick={() => set(true)}>
        查看文件信息
      </Button>
      <Drawer
        title="文件信息"
        size={480}
        open={open}
        onClose={() => set(false)}
      >
        山间地图.png · 256 KB
      </Drawer>
    </>
  );
}
