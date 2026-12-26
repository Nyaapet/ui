import { Button, RemovableTag, Space } from "@nyaapet/ui";
import { useState } from "react";

const colors = ["靛蓝", "橙黄", "墨绿"];
export default function Example() {
  const [tags, setTags] = useState(colors);
  return (
    <Space wrap>
      {tags.map((tag) => (
        <RemovableTag
          key={tag}
          label={tag}
          onRemove={() => setTags(tags.filter((item) => item !== tag))}
        />
      ))}
      <Button
        type="button"
        variant="ghost"
        disabled={tags.length === colors.length}
        onClick={() => setTags(colors)}
      >
        恢复颜色
      </Button>
    </Space>
  );
}
