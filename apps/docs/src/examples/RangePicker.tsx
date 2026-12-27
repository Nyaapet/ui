import { useId } from "react";
import { DatePicker } from "@nyaapet/ui";

export default function Example() {
  const start = useId();
  const end = useId();
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <div style={{ display: "flex", gap: 12 }}>
        <label htmlFor={start}>开始日期</label>
        <label htmlFor={end}>结束日期</label>
      </div>
      <DatePicker.RangePicker
        id={{ start, end }}
        placeholder={["开始日期", "结束日期"]}
        format="YYYY/MM/DD"
        disabledDate={(date) => date.day() === 0}
      />
    </div>
  );
}
