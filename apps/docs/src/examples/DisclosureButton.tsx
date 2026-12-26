import { DisclosureButton } from "@nyaapet/ui";
import { useId, useState } from "react";

export default function Example() {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  return (
    <div>
      <DisclosureButton
        controls={id}
        expanded={expanded}
        onExpandedChange={setExpanded}
        expandText="查看文件详情"
        collapseText="收起文件详情"
      />
      <p id={id} hidden={!expanded}>
        海岸地图.svg · 8 KB
      </p>
    </div>
  );
}
