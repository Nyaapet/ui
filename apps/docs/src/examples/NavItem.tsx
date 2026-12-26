import { NavItem } from "@nyaapet/ui";
import { useState } from "react";

const places = [
  { name: "雾湾", detail: "海边的木栈道" },
  { name: "枫桥", detail: "溪谷中的石桥" },
];
export default function Example() {
  const [active, setActive] = useState("雾湾");
  return (
    <nav aria-label="地点目录">
      {places.map((place, index) => (
        <NavItem
          key={place.name}
          marker={index + 1}
          title={place.name}
          description={place.detail}
          active={active === place.name}
          onClick={() => setActive(place.name)}
        />
      ))}
    </nav>
  );
}
