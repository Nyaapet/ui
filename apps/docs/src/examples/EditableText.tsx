import { Typography } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [title, setTitle] = useState("海岸漫步路线");
  return (
    <Typography.Paragraph
      editable={{
        text: title,
        tooltip: "编辑标题",
        maxLength: 40,
        onChange: setTitle,
      }}
    >
      {title || "未命名"}
    </Typography.Paragraph>
  );
}
