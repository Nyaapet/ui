import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Result } from "../../src/display/surfaces.js";

it("结果展示提供状态语义", () => {
  render(<Result title="文件已移走" subTitle="找不到原位置" />);
  expect(screen.getByRole("status")).toHaveTextContent("文件已移走");
  expect(screen.getByRole("status")).toHaveTextContent("找不到原位置");
});
