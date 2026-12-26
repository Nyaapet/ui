import { Button, TextInput, Space } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [count, setCount] = useState(2);
  return (
    <Space.Compact block>
      <Button
        type="button"
        aria-label="减少数量"
        disabled={count === 1 || undefined}
        onClick={() => setCount(count - 1)}
      >
        −
      </Button>
      <TextInput aria-label="数量" value={count} readOnly />
      <Button
        type="button"
        aria-label="增加数量"
        disabled={count === 9 || undefined}
        onClick={() => setCount(count + 1)}
      >
        +
      </Button>
    </Space.Compact>
  );
}
