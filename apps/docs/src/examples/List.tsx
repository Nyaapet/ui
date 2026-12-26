import { Button, List } from "@nyaapet/ui";
import { useState } from "react";
export default function Example() {
  const [marked, mark] = useState<string>();
  return (
    <List
      dataSource={["海岸地图.svg", "路线笔记.txt", "灯塔速写.png"]}
      renderItem={(name) => (
        <List.Item
          key={name}
          actions={[
            <Button
              type="button"
              key="pin"
              variant="ghost"
              aria-pressed={marked === name}
              onClick={() => mark(marked === name ? undefined : name)}
            >
              {marked === name ? "取消标记" : "标记"}
            </Button>,
          ]}
        >
          {name}
        </List.Item>
      )}
    />
  );
}
