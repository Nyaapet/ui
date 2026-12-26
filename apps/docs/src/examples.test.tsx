import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderToString } from "react-dom/server";
import type { ComponentType } from "react";
import { formList } from "./examples/form-list";
import { displayList } from "./examples/display-list";

const files = import.meta.glob<{ default: ComponentType }>("./examples/*.tsx");
const snippets = import.meta.glob<string>("./examples/*.tsx", {
  query: "?raw",
  import: "default",
});
const all = [...formList, ...displayList];
test("每个公开示例都有唯一的导航入口和独立代码", () => {
  const paths = all.map((item) => "./examples/" + item.id + ".tsx");
  expect(paths.sort()).toEqual(Object.keys(files).sort());
  expect(new Set(paths.map((id) => id.toLowerCase())).size).toBe(paths.length);
});
test.each(all)("$id 在服务端和浏览器均可渲染", async ({ id }) => {
  const path = "./examples/" + id + ".tsx";
  const { default: Example } = await files[path]!();
  const code = await snippets[path]!();
  expect(code).toContain('from "@nyaapet/ui"');
  expect(code).not.toMatch(/from ["'](?!react["']|@nyaapet\/ui["'])/);
  expect(() => renderToString(<Example />)).not.toThrow();
  const mounted = render(<Example />);
  expect(
    mounted.baseElement.querySelector("div")?.childNodes.length,
  ).toBeGreaterThan(0);
});

test("复制新示例会携带客户端声明和样式入口", async () => {
  const { exampleCode } = await import("./Catalog");
  const snippet = exampleCode(await snippets["./examples/RangePicker.tsx"]!());
  expect(snippet).toMatch(/^"use client";/);
  expect(snippet).toContain('import "@nyaapet/ui/styles.css";');
  expect(snippet).toContain("DatePicker.RangePicker");
});
