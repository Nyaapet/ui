import { Flex, SortableDragHandle, useSortableRows } from "@nyaapet/ui";
import { useId, useState } from "react";

export default function Example() {
  const [items, set] = useState(["摘要", "正文", "附录"]);
  const scopeId = useId();
  const sorting = useSortableRows({
    getKey: (row) => row,
    items,
    onChange: set,
    scopeId,
    dragType: "application/x-section",
  });
  return (
    <Flex vertical gap="small">
      {items.map((label, index) => (
        <div
          key={label}
          data-drag-row=""
          onDragLeave={sorting.handleDragLeave}
          onDragOver={(e) => sorting.handleDragOver(e, index)}
          onDrop={(e) => sorting.handleDrop(e, index)}
        >
          <SortableDragHandle
            label={"拖动" + label}
            index={index}
            sorting={sorting}
            dragImageSelector="[data-drag-row]"
          />{" "}
          {label}
        </div>
      ))}
    </Flex>
  );
}
