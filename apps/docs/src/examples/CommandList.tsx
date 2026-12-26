import { TextInput, useCommandList } from "@nyaapet/ui";
import { useState } from "react";
export default function Example() {
  const [open, show] = useState(false);
  const [text, set] = useState("");
  const menu = useCommandList({
    label: "快捷操作",
    open,
    items: [
      {
        value: "file",
        label: "新建文件",
        shortcut: "/file",
      },
      {
        value: "folder",
        label: "新建文件夹",
        shortcut: "/folder",
      },
    ],
    onSelect: (key) => {
      set("/" + key);
      show(false);
    },
    onClose: () => show(false),
  });
  return (
    <div>
      <TextInput
        role="combobox"
        aria-expanded={menu.open}
        aria-label="命令"
        {...menu.controls}
        value={text}
        placeholder="点击输入框选择命令"
        onKeyDown={menu.keyDown}
        onFocus={() => show(true)}
        onClick={() => show(true)}
        onBlur={() => show(false)}
        onChange={(e) => {
          set(e.target.value);
          show(true);
        }}
      />
      {menu.list}
    </div>
  );
}
