import { useState } from "react";
import { Cascader, Flex } from "@nyaapet/ui";

const groups = [
  { value: "文档", children: ["便笺", "日记"] },
  { value: "图片", children: ["山林", "海岸"] },
].map(({ value, children }) => ({
  value,
  label: value,
  children: children.map((item) => ({ value: item, label: item })),
}));

export default function Example() {
  const [path, setPath] = useState(["文档", "便笺"]);
  return (
    <Flex vertical gap="small" role="group" aria-label="文件夹路径">
      <Cascader.Panel
        options={groups}
        value={path}
        onChange={(values) => setPath(values.map(String))}
      />
      <output>{path.join(" / ")}</output>
    </Flex>
  );
}
