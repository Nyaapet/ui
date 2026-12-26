import { useState } from "react";
import { Button, Checkbox, SelectionBar } from "@nyaapet/ui";

const names = ["日记", "地图", "照片"];
export default function Example() {
  const [selected, setSelected] = useState<string[]>(["地图"]);
  const all = selected.length === names.length;
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Checkbox.Group
        role="group"
        aria-label="选择文件夹"
        options={names}
        value={selected}
        onChange={setSelected}
      />
      <SelectionBar
        variant="inset"
        label="选择文件夹"
        count={`已选 ${selected.length} 项`}
        scope={`共 ${names.length} 项`}
      >
        <Button type="button" onClick={() => setSelected(all ? [] : names)}>
          {all ? "清空选择" : "全选"}
        </Button>
      </SelectionBar>
    </div>
  );
}
