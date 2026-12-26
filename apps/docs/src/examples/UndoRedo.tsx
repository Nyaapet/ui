import { Space, UndoRedo } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [changed, set] = useState(true);
  return (
    <Space>
      <UndoRedo
        onUndo={changed ? () => set(false) : undefined}
        onRedo={!changed ? () => set(true) : undefined}
      />
      {changed ? "海岸地图（新版）.svg" : "海岸地图.svg"}
    </Space>
  );
}
