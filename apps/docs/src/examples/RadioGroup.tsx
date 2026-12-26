import { Radio } from "@nyaapet/ui";

export default function Example() {
  return (
    <Radio.Group
      aria-label="纸张方向"
      options={["纵向", "横向"]}
      defaultValue="纵向"
    />
  );
}
