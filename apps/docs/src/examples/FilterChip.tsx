import { FilterChip } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [imagesOnly, setImagesOnly] = useState(false);
  return (
    <div>
      <FilterChip pressed={imagesOnly} onPressedChange={setImagesOnly}>
        只看图片
      </FilterChip>
      <ul>
        <li>海岸地图.svg</li>
        {!imagesOnly && <li>路线笔记.txt</li>}
      </ul>
    </div>
  );
}
