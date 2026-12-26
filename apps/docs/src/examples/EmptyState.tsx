import { Button, EmptyState } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [empty, set] = useState(true);
  return (
    <EmptyState empty={empty} description="暂无收藏">
      {!empty && <p>海岸地图.svg</p>}
      <Button type="button" onClick={() => set(!empty)}>
        {empty ? "收藏海岸地图" : "取消收藏"}
      </Button>
    </EmptyState>
  );
}
