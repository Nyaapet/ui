import { DisclosureButton, DisclosurePanel, TextInput } from "@nyaapet/ui";
import { useId, useState } from "react";

export default function Example() {
  const id = useId();
  const [open, setOpen] = useState(true);
  return (
    <div>
      <DisclosureButton
        controls={id}
        expanded={open}
        onExpandedChange={setOpen}
        expandText="展开备注"
        collapseText="收起备注"
      />
      <DisclosurePanel id={id} open={open}>
        <TextInput aria-label="备注" placeholder="输入一条备注" />
      </DisclosurePanel>
    </div>
  );
}
