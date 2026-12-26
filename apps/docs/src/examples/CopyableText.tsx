import { CopyableText } from "@nyaapet/ui";

export default function Example() {
  return (
    <div style={{ maxWidth: "15rem" }}>
      <CopyableText
        value="海岸漫步路线图（含灯塔、林间步道与观景点）.svg"
        ellipsis
        tooltips={["复制完整文件名", "已复制文件名"]}
      />
    </div>
  );
}
