import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { Progress } from "../../src/display/controls.js";

import "../../src/styles.css";
import "../../src/styles/03-display.css";

test("进度条在带操作按钮的弹性容器中保持可伸展轨道", () => {
  render(
    <div style={{ display: "flex", alignItems: "center" }}>
      <Progress aria-label="处理进度" percent={60} />
      <button type="button">继续</button>
    </div>,
  );

  const progress = screen.getByRole("progressbar", { name: "处理进度" });
  expect(progress).toHaveClass("ny-ui-progress-bar");
  expect(getComputedStyle(progress.parentElement!).flexGrow).toBe("1");
});
