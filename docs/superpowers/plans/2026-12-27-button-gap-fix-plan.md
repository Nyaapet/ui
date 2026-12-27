# Button Gap Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (recommended) or superpowers:subagent-driven-development. Steps use checkbox (`- [x]`) syntax.

**Goal:** 修复两套 Button 的可访问状态和 ref 类型缺口，并补充覆盖基础版与增强版的直接回归测试。

**Architecture:** 保留公开基础 `Button` 和内部增强 `display/controls.tsx` Button 的现有职责，不合并 API。增强 Button 的 ref 改为 `HTMLButtonElement | HTMLAnchorElement`，链接 loading 分支与按钮分支统一暴露 `aria-busy`，基础 Button 增加针对关键状态和键盘行为的直接测试。

**Tech Stack:** React 19, TypeScript 6, Vitest, Testing Library, CSS layers。

**Spec:** 本次任务来自 Button 审查结果，具体缺口记录在此前的评估回复中，并纳入 Apple 风格的状态、尺寸、对比度、焦点、动效和触控区域验收。

## Global Constraints

- 保持默认按钮 `type="button"`。
- 保持现有 `loading` 会阻止重复操作的行为。
- 不新增第三套 Button API，不修改无关组件。
- 回归测试使用用户可观察的 DOM、ARIA 和事件行为。
- Apple 风格验收覆盖 default、primary、ghost、hover、pressed、focus-visible、disabled、loading、dark mode 和 reduced motion。

## Review Focus

- 基础 Button loading 必须同时拥有 `disabled`、`aria-busy="true"` 和隐藏 spinner，测试覆盖。
- 基础 Button 必须保持默认不提交、显式 submit 可提交，测试覆盖。
- 基础 Button 必须通过 Tab 到达并保留 focus-visible 样式，测试覆盖可观察焦点。
- 增强 Button 的链接 loading 必须设置 `aria-busy`，且 disabled 链接不能导航或触发回调，测试覆盖。
- 增强 Button 的 `ref` 在按钮和链接两种渲染分支都必须指向实际 DOM 节点，测试覆盖。
- 文档页必须展示三个 variant、禁用和 loading 控件，真实页面检查状态切换、暗色主题、焦点环和可见触控区域。

### Task 1: 基础 Button 直接回归测试

**Files:**

- Create: `packages/ui/test/button.test.tsx`
- Test: `packages/ui/test/button.test.tsx`

- [x] **Step 1: 写基础 Button 状态、表单和键盘焦点的失败测试**

  覆盖 loading 的 `disabled`、`aria-busy`、spinner 和点击阻止，默认 `type="button"` 与显式 submit，三个 variant 的 data 属性，以及 Tab 后焦点落在按钮上。

- [x] **Step 2: 运行基础 Button 测试确认当前实现能捕获缺口**

  Run: `pnpm vitest run packages/ui/test/button.test.tsx`

- [x] **Step 3: 以最小改动修复基础 Button 测试发现的问题**

- [x] **Step 4: 重新运行基础 Button 测试确认通过**

### Task 2: 增强 Button 的链接状态与 ref

**Files:**

- Create: `packages/ui/test/display/button.test.tsx`
- Modify: `packages/ui/src/display/controls.tsx`
- Test: `packages/ui/test/display/button.test.tsx`

- [x] **Step 1: 写增强 Button 链接 loading、禁用链接和双分支 ref 的失败测试**

  测试 `href + loading` 返回 `<a>` 时设置 `aria-busy="true"`、移除 href、设置 `aria-disabled` 和 `tabIndex=-1`。测试禁用链接点击不会调用回调。分别渲染按钮和链接，断言 ref 指向实际 DOM 节点。

- [x] **Step 2: 运行增强 Button 测试确认当前实现失败**

  Run: `pnpm vitest run packages/ui/test/display/button.test.tsx`

- [x] **Step 3: 修改增强 Button 的 ref 类型和链接 loading ARIA**

  使用 `forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>`，链接分支传递 `ref`，并设置 `aria-busy={loading || props["aria-busy"] || undefined}`。保持现有 disabled href、tabIndex 和 onClick 行为。

- [x] **Step 4: 重新运行增强 Button 测试确认通过**

### Task 3: 全量验证

**Files:**

- Modify: `docs/superpowers/plans/2026-12-27-button-gap-fix-plan.md`

- [x] **Step 1: 运行完整测试**

  Run: `pnpm test`

- [x] **Step 2: 运行类型检查、格式检查和构建**

  Run: `pnpm typecheck`

  Run: `pnpm format:check`

  Run: `pnpm build`

- [x] **Step 3: 检查工作区差异和计划完成情况**

  Run: `git diff --check && git status --short`

### Task 4: Apple 风格视觉与响应式回归

**Files:**

- Modify: `packages/ui/src/styles.css`
- Modify: `packages/ui/src/styles/03-display.css`
- Modify: `packages/ui/src/styles/09-compact.css`
- Modify: `apps/docs/src/site.css`
- Create: `packages/ui/test/button-style.test.ts`

- [x] **Step 1: 写 44px 触控区域、pressed 和窄屏布局的失败样式测试**

- [x] **Step 2: 增加基础版与增强版 Button 的 44px 最小高度/宽度、换行和 pressed 状态**

- [x] **Step 3: 修正 docs 预览容器的 min-width 和局部按钮覆盖**

- [x] **Step 4: 通过内置浏览器检查最新产物的尺寸、loading、disabled 和 focus ring**

  浏览器回归记录了 320px × 720px 与 375px × 720px 两个真实视口，并直接测量 `data-testid="button-long-label"`。两个视口下超长按钮高度均为 49.1875px，`body.scrollWidth` 和 `document.documentElement.scrollWidth` 都等于视口宽度，按钮 `scrollWidth === clientWidth`，`white-space` 为 `normal`，`overflow-wrap` 为 `anywhere`，右边界均在视口内。

- [x] **Step 5: 运行完整验证**

  Run: `pnpm test`

  Run: `pnpm typecheck`

  Run: `pnpm format:check`

  Run: `pnpm build`

### Task 5: docs 超长文案浏览器样例

**Files:**

- Modify: `apps/docs/src/Playground.tsx`
- Modify: `apps/docs/src/App.test.tsx`
- Modify: `apps/docs/src/site.css`

- [x] **Step 1: 在 Button 实时预览和代码示例中加入固定超长文案**

  文案为 `这是一个用于验证窄屏换行和触控区域的超长按钮文案示例`，使用 `data-testid="button-long-label"` 和 `sample-long-button` class 便于浏览器回归定位。

- [x] **Step 2: 通过真实浏览器检查 320px 与 375px 视口**

  320px × 720px 下长按钮高度为 49.1875px，左右边界为 31px/289px，页面滚动宽度为 320px，按钮 `scrollWidth/clientWidth` 为 256/256。

  375px × 720px 下长按钮高度为 49.1875px，左右边界为 47.5px/327.5px，页面滚动宽度为 375px，按钮 `scrollWidth/clientWidth` 为 278/278。

  两个视口下 computed `white-space` 均为 `normal`，`overflow-wrap` 均为 `anywhere`，测试后恢复默认 viewport。

- [x] **Step 3: 增加 docs 单测并运行完整验证**

  `apps/docs/src/App.test.tsx` 锁定超长样例存在，完整测试共 30 个测试文件、265 个测试通过。
