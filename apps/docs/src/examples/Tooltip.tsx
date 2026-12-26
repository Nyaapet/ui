import { useState } from "react";
import { Button, Tooltip } from "@nyaapet/ui";

export default function Example() {
  const [saved, set] = useState(false);
  const label = saved ? "取消收藏" : "加入收藏";
  return (
    <Tooltip title={label} trigger={["hover", "focus"]}>
      <Button
        type="button"
        aria-label={label}
        aria-pressed={saved}
        onClick={() => set(!saved)}
      >
        <span aria-hidden="true">{saved ? "★" : "☆"}</span>
      </Button>
    </Tooltip>
  );
}
