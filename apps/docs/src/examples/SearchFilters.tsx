import { useState } from "react";
import { Button, Checkbox, SearchFilters, TextInput } from "@nyaapet/ui";

const files = [
  { name: "山林地图", favorite: false },
  { name: "海岛地图", favorite: true },
  { name: "旅行笔记", favorite: true },
];

export default function Example() {
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [matches, setMatches] = useState(files);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setMatches(
          files.filter(
            (file) =>
              file.name.includes(name.trim()) &&
              (!favoritesOnly || file.favorite),
          ),
        );
      }}
    >
      <SearchFilters
        expanded={expanded}
        onToggle={() => setExpanded(!expanded)}
        advanced={
          <Checkbox
            checked={favoritesOnly}
            onChange={(event) => setFavoritesOnly(event.target.checked)}
          >
            仅显示收藏
          </Checkbox>
        }
        actions={
          <Button type="submit" variant="primary">
            应用
          </Button>
        }
      >
        <TextInput
          aria-label="文件名"
          placeholder="输入文件名"
          value={name}
          onChange={(event) => setName(event.target.value)}
          allowClear
        />
      </SearchFilters>
      <output>
        {matches.map((file) => file.name).join("、") || "没有匹配的文件"}
      </output>
    </form>
  );
}
