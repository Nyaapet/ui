import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const stylesheet = readFileSync(
  resolve(process.cwd(), "packages/ui/src/styles.css"),
  "utf8",
);

test("基础 Input 使用 Apple 风格的贴边焦点状态", () => {
  expect(stylesheet).toMatch(
    /\.ny-input:focus\s*\{\s*border-color: var\(--ny-ink\);/,
  );
  expect(stylesheet).toMatch(
    /\.ny-input:focus-visible\s*\{[\s\S]*?outline-offset: 1px;/,
  );
});
