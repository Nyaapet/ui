import { Button, Popover } from "@nyaapet/ui";

export default function Example() {
  return (
    <Popover
      trigger="click"
      placement="bottom"
      title="支持的文件格式"
      content="图片可使用 PNG、JPEG 或 WebP 格式。"
    >
      <Button type="button">查看图片格式</Button>
    </Popover>
  );
}
