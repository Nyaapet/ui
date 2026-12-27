import { useState } from "react";
import { ColorPicker } from "@nyaapet/ui";

export default function Example() {
  const [value, setValue] = useState("#427aa1");
  return (
    <ColorPicker
      aria-label="标记颜色"
      defaultOpen
      value={value}
      onChange={(color) => setValue(color.toHexString())}
      showText={(color) => color.toHexString().toUpperCase()}
    />
  );
}
