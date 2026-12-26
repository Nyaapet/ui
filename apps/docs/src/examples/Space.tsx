import { Button, Space } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [loose, setLoose] = useState(false);
  return (
    <Space size={loose ? "large" : "small"} wrap>
      <Button
        type="button"
        aria-pressed={!loose}
        onClick={() => setLoose(false)}
      >
        紧凑间距
      </Button>
      <Button type="button" aria-pressed={loose} onClick={() => setLoose(true)}>
        宽松间距
      </Button>
    </Space>
  );
}
