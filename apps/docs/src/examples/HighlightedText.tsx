import { HighlightedText, TextInput } from "@nyaapet/ui";
import { useState } from "react";
export default function Example() {
  const [query, set] = useState("海岸");
  return (
    <div>
      <TextInput
        aria-label="高亮关键词"
        value={query}
        onChange={(e) => set(e.target.value)}
        allowClear
      />
      <p>
        <HighlightedText query={query}>
          沿着海岸小路，走到海岸灯塔。
        </HighlightedText>
      </p>
    </div>
  );
}
