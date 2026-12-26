import { useState } from "react";
import { ConfigProvider, Checkbox, Switch, TextInput } from "@nyaapet/ui";

export default function Example() {
  const [disabled, setDisabled] = useState(false);
  return (
    <div style={{ display: "grid", gap: 12 }}>
      <label>
        锁定设置{" "}
        <Switch
          checked={disabled}
          onChange={setDisabled}
          aria-label="锁定设置"
        />
      </label>
      <ConfigProvider componentDisabled={disabled} componentSize="small">
        <TextInput aria-label="文件夹名称" defaultValue="旅行照片" />
        <Checkbox defaultChecked>显示缩略图</Checkbox>
      </ConfigProvider>
    </div>
  );
}
