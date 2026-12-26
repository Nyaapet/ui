import { SortableTableRow, useSortableRows } from "@nyaapet/ui";
import { useId, useState } from "react";

export default function Example() {
  const [items, set] = useState([
    "海岸地图.svg",
    "路线笔记.txt",
    "灯塔速写.png",
  ]);
  const scopeId = useId();
  const sorting = useSortableRows({
    getKey: (row) => row,
    items,
    scopeId,
    dragType: "application/x-file-row",
    onChange: set,
  });
  return (
    <table aria-label="文件顺序">
      <thead>
        <tr>
          <th scope="col">排序</th>
          <th scope="col">文件名</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, index) => (
          <SortableTableRow
            key={item}
            label={"拖动" + item}
            sorting={sorting}
            index={index}
          >
            <td>{item}</td>
          </SortableTableRow>
        ))}
      </tbody>
    </table>
  );
}
