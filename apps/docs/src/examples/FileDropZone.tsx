import { Button, FileDropZone, TextInput } from "@nyaapet/ui";
import { useState } from "react";
export default function Example() {
  const [files, set] = useState<string[]>([]);
  return (
    <FileDropZone
      hint="松开以添加"
      onFiles={(list) => set(list.map((file) => file.name))}
    >
      <TextInput
        aria-label="附件说明"
        placeholder="将文件拖到这里，或在此粘贴"
      />
      {files.length > 0 && (
        <p>
          {files.join("、")}{" "}
          <Button type="button" variant="ghost" onClick={() => set([])}>
            清空
          </Button>
        </p>
      )}
    </FileDropZone>
  );
}
