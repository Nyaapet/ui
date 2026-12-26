import { useState } from "react";
import { AutoComplete } from "@nyaapet/ui";

const options = ["月湾", "月湖", "松林", "松溪"];

export default function Example() {
  const [value, setValue] = useState("");
  return (
    <AutoComplete
      aria-label="城市名称"
      placeholder="输入城市名称或从建议中选择"
      allowClear
      value={value}
      onChange={(text) => setValue(text ?? "")}
      options={options
        .filter((item) => item.includes(value.trim()))
        .map((item) => ({ value: item }))}
    />
  );
}
