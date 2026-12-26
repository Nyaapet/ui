import { CheckList } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [value, set] = useState([1]);
  return (
    <CheckList
      label="显示列"
      value={value}
      onChange={set}
      options={[
        { value: 1, label: "文件名" },
        { value: 2, label: "文件大小" },
      ]}
    />
  );
}
