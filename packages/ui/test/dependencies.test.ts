import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const root = resolve(process.cwd());
const files = [
  "packages/ui/package.json",
  "pnpm-lock.yaml",
  "packages/ui/src/forms/Form.tsx",
  "packages/ui/src/forms/Input.tsx",
  "packages/ui/src/forms/Select.tsx",
  "packages/ui/src/forms/DatePicker.tsx",
  "packages/ui/src/display/disclosure.tsx",
  "packages/ui/src/table/Table.tsx",
  "packages/ui/src/table/Pagination.tsx",
  "packages/ui/src/overlays/dialog.tsx",
  "packages/ui/src/overlays/floating.tsx",
].map((file) => readFileSync(resolve(root, file), "utf8"));

test("组件库不依赖旧组件包", () => {
  const packageName = ["rc", "component"].join("-");
  expect(files.join("\n")).not.toContain(packageName);
});
