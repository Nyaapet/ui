import { Button, Empty } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [imagesOnly, setImagesOnly] = useState(true);
  return imagesOnly ? (
    <Empty description="没有图片文件">
      <Button type="button" onClick={() => setImagesOnly(false)}>
        查看全部文件
      </Button>
    </Empty>
  ) : (
    <div>
      <p>路线笔记.txt</p>
      <Button type="button" onClick={() => setImagesOnly(true)}>
        只看图片
      </Button>
    </div>
  );
}
