import { Button, FileDropZone, TextInput } from "@nyaapet/ui";
import { useState } from "react";
export default function Example() {
  const [files, set] = useState<string[]>([]);
  return (
    <FileDropZone
      hint="松开以添加"
      onFiles={(list) => set(list.map((file) => file.name))}
    >
      <div className="ny-file-drop-prompt" aria-hidden="true">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 16V4m0 0L8 8m4-4 4 4M5 14v3a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3v-3"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span>拖放文件或粘贴到这里</span>
      </div>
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
