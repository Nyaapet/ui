import { useState } from "react";
import { Flex, TextInput } from "@nyaapet/ui";

export default function Example() {
  const [term, setTerm] = useState("");
  const names = ["海岛照片", "山林地图", "海岛地图", "日落照片"];
  const matches = names.filter((name) => name.includes(term));
  return (
    <Flex vertical gap="small">
      <TextInput.Search
        aria-label="搜索文件"
        placeholder="输入文件名称"
        allowClear
        enterButton="搜索"
        onSearch={(value) => setTerm(value.trim())}
      />
      <output>
        {term
          ? matches.join("、") || "没有匹配的文件"
          : "共 " + names.length + " 个文件"}
      </output>
    </Flex>
  );
}
