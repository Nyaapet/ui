import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Table } from "../src/table/Table.js";

it("排序按钮表达当前排序方向并更新表格顺序", async () => {
  const user = userEvent.setup();
  render(
    <Table
      rowKey="id"
      dataSource={[
        { id: "a", name: "苹果" },
        { id: "b", name: "香蕉" },
      ]}
      columns={[
        {
          key: "name",
          title: "名称",
          dataIndex: "name",
          sorter: (left, right) => left.name.localeCompare(right.name),
        },
      ]}
      pagination={false}
    />,
  );
  const sort = screen.getByRole("button", { name: "名称" });
  expect(sort).toHaveAttribute("aria-pressed", "false");
  await user.click(sort);
  expect(sort).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("columnheader", { name: /名称/ })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  expect(screen.getAllByRole("row")[1]).toHaveTextContent("苹果");
});
