import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const root = resolve(process.cwd());
const files = readdirSync(resolve(root, "packages/ui/src/components/ui"))
  .filter((file) => file.endsWith(".tsx"))
  .map((file) =>
    readFileSync(resolve(root, "packages/ui/src/components/ui", file), "utf8"),
  );

test("基础组件不依赖旧组件包", () => {
  const packageName = ["rc", "component"].join("-");
  expect(files.join("\n")).not.toContain(packageName);
});
