import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, test } from "vitest";

const baseStyles = readFileSync(
  resolve(process.cwd(), "packages/ui/src/styles.css"),
  "utf8",
);
const displayStyles = readFileSync(
  resolve(process.cwd(), "packages/ui/src/styles/03-display.css"),
  "utf8",
);
const compactStyles = readFileSync(
  resolve(process.cwd(), "packages/ui/src/styles/09-compact.css"),
  "utf8",
);
const docsStyles = readFileSync(
  resolve(process.cwd(), "apps/docs/src/site.css"),
  "utf8",
);

test("基础 Button 在窄屏保持 44px 触控区域并允许长文案换行", () => {
  expect(baseStyles).toMatch(
    /\.ny-button\s*\{[\s\S]*?min-height: max\(var\(--ny-height\), 44px\);/,
  );
  expect(baseStyles).toMatch(
    /\.ny-button\s*\{[\s\S]*?min-width: min\(44px, 100%\);/,
  );
  expect(baseStyles).toMatch(
    /\.ny-button\s*\{[\s\S]*?white-space: normal;[\s\S]*?overflow-wrap: anywhere;/,
  );
});

test("两套 Button 都有 pressed 状态，增强版各尺寸保持 44px 触控区域", () => {
  expect(baseStyles).toMatch(
    /\.ny-button:enabled:active\s*\{[\s\S]*?transform: translateY\(1px\);/,
  );
  expect(displayStyles).toMatch(
    /\.ny-ui-btn:active:not\(:disabled, \[aria-disabled="true"\]\)\s*\{[\s\S]*?transform: translateY\(1px\);/,
  );
  expect(displayStyles).toContain(
    "min-height: max(var(--ny-ui-control-height), 44px);",
  );
  expect(displayStyles).toContain(
    "min-height: max(var(--ny-ui-control-height-sm), 44px);",
  );
  expect(displayStyles).toContain(
    "min-height: max(var(--ny-ui-control-height-lg), 44px);",
  );
  expect(compactStyles).toContain(
    "min-width: max(var(--ny-ui-control-height), 44px);",
  );
});

test("docs Button 预览容器允许窄屏收缩，局部按钮覆盖保持 44px", () => {
  expect(docsStyles).toMatch(
    /\.demo\s*\{[\s\S]*?min-width: 0;[\s\S]*?min-height: 240px;/,
  );
  expect(docsStyles).toMatch(
    /\.sample\s*\{[\s\S]*?width: 100%;[\s\S]*?min-width: 0;/,
  );
  expect(docsStyles).toMatch(/\.quiet\s*\{[\s\S]*?min-height: 44px;/);
});
