import { Button, Result } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [found, setFound] = useState(false);
  return (
    <Result
      status={found ? "success" : "404"}
      title={found ? "已找到副本" : "文件已移走"}
      subTitle={found ? "海岸地图（副本）.svg" : "原位置找不到海岸地图.svg。"}
      extra={
        <Button type="button" onClick={() => setFound(!found)}>
          {found ? "查看原位置" : "查看副本"}
        </Button>
      }
    />
  );
}
