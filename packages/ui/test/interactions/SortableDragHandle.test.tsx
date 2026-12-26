import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { SortableDragHandle } from "../../src/interactions/SortableDragHandle.js";
import type { SortableRowsController } from "../../src/interactions/sortableRows.js";

it("排序把手声明上下方向键快捷方式", () => {
  const sorting = {
    canReorder: true,
    handleDragStart: vi.fn(),
    handleDragEnd: vi.fn(),
    handleDragOver: vi.fn(),
    handleDragLeave: vi.fn(),
    handleDrop: vi.fn(),
    handleKeyDown: vi.fn(),
  } satisfies SortableRowsController;
  render(
    <SortableDragHandle
      label="拖动名称"
      sorting={sorting}
      index={0}
      dragImageSelector="tr"
    />,
  );
  expect(screen.getByRole("button", { name: "拖动名称" })).toHaveAttribute(
    "aria-keyshortcuts",
    "ArrowUp ArrowDown",
  );
});
