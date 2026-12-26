import { SettingRow, Switch } from "@nyaapet/ui";
import { useId, useState } from "react";

export default function Example() {
  const id = useId();
  const [showExtension, setShowExtension] = useState(true);
  return (
    <SettingRow
      title="显示扩展名"
      htmlFor={id}
      description={showExtension ? "海岸地图.svg" : "海岸地图"}
    >
      <Switch id={id} checked={showExtension} onChange={setShowExtension} />
    </SettingRow>
  );
}
