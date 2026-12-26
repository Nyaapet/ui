import { Button, PageHeader } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [saved, setSaved] = useState(false);
  return (
    <PageHeader
      headingLevel={2}
      title="海岸地图.svg"
      actions={
        <Button
          type="button"
          aria-pressed={saved}
          onClick={() => setSaved(!saved)}
        >
          {saved ? "取消收藏" : "收藏文件"}
        </Button>
      }
    >
      矢量图形 · 8 KB
    </PageHeader>
  );
}
