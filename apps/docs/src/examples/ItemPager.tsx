import { ItemPager } from "@nyaapet/ui";
import { useState } from "react";

export default function Example() {
  const [current, set] = useState(2);
  return <ItemPager current={current} total={8} onChange={set} />;
}
