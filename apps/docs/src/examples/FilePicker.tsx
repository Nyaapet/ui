import { Button, FilePicker, Space } from "@nyaapet/ui";
import { useRef, useState } from "react";
export default function Example() {
  const input = useRef<HTMLInputElement>(null);
  const [name, set] = useState("");
  return (
    <Space wrap>
      <FilePicker
        ref={input}
        aria-label="选择文档"
        onFiles={([file]) => set(file?.name ?? "")}
      />
      <Button
        type="button"
        variant="primary"
        className="ny-file-picker-trigger"
        onClick={() => input.current?.click()}
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
        >
          <path
            d="M8 10V2m0 0L5 5m3-3 3 3M3 9v3.5A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5V9"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        选择文件
      </Button>
      {name && <span role="status">{name}</span>}
    </Space>
  );
}
