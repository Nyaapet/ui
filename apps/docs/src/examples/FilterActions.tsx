import { useState } from "react";
import { FilterActions, Space } from "@nyaapet/ui";
export default function Example() {
  const [state, setState] = useState("尚未提交");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        setState("已提交");
      }}
    >
      <Space wrap>
        <FilterActions
          submitLabel="查询"
          resetLabel="重置"
          onReset={() => setState("已重置")}
        />
        <output>{state}</output>
      </Space>
    </form>
  );
}
