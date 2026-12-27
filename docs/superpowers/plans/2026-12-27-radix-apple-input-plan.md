# Radix Apple 风格 Input Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 移除整个组件库的 `@rc-component/*` 依赖，把所有公开控件迁移为 shadcn/ui 风格的本地源码封装，交互层使用 Radix Primitive、现有 Radix 控件和原生 React/DOM，并优化基础 `Input` 为精致、可访问的 Apple 风格文本字段。

**Architecture:** 保持现有公开 API，所有控件由仓库内源码拥有，基础 Input 使用 Radix `Primitive`，复杂控件按领域使用现有 Radix primitive 或本地 React/DOM 实现。CSS 继续使用现有 token 文件，形成 shadcn/ui 的源码所有权模式和 Apple 风格状态层。迁移完成后 package manifest 和源码中都不再有 `@rc-component/*`。

**Tech Stack:** React 19, TypeScript 6, `@radix-ui/react-primitive`, Vitest, Testing Library, Vite。

**Spec:** `docs/superpowers/specs/2026-12-27-radix-apple-input-design.md`

## Global Constraints

- 保持 `InputProps` 与 `Input` 导出不变。
- 不引入 shadcn 或 Radix Themes。
- 不保留 `@rc-component/*` 运行时、类型或 locale 依赖。
- 通过 `pnpm build:ui`、相关领域测试、完整 `pnpm test` 和 `rg` 依赖扫描验证。

## Review Focus

- 受控输入清空后仍回传原生 `input` 事件并恢复焦点。
- 非受控输入在表单 reset 后仍正确显示清空按钮状态。
- 输入法组词期间按 Escape 不得清空内容。
- `disabled` 与 `readOnly` 不得显示或激活清空按钮。
- Radix Primitive 不得改变原生 input 的 ref、aria 和表单属性。

### Task 1: Radix Primitive 基础 Input

**Files:**

- Modify: `packages/ui/package.json`
- Modify: `packages/ui/src/input.tsx`
- Test: `packages/ui/test/controls.test.tsx`

**Interfaces:**

- Consumes: 现有 `InputProps` 与 `Input` 行为。
- Produces: 继续导出相同 `Input` 和 `InputProps`，底层节点来自 `Primitive.input` 与 `Primitive.button`。

- [ ] **Step 1: 写失败测试**

  在 `packages/ui/test/controls.test.tsx` 增加测试，断言基础 `Input` 仍渲染 `input`，能透传 `aria-label`、`name`、`data-*` 和 ref，并且 `allowClear` 的按钮仍可清空并把焦点恢复到 input。

- [ ] **Step 2: 运行测试确认失败**

  Run: `pnpm vitest run packages/ui/test/controls.test.tsx -t "Radix"`

  Expected: FAIL，因为测试先要求新的 Radix 组合行为。

- [ ] **Step 3: 添加直接依赖并替换底层元素**

  在 `packages/ui/package.json` 增加 `@radix-ui/react-primitive`，在 `packages/ui/src/input.tsx` 中导入 `Primitive`。用 `Primitive.input` 替换原生 input，用 `Primitive.button` 替换清空按钮，不改变现有事件处理、ref 和 props 透传。

- [ ] **Step 4: 运行 Input 测试确认通过**

  Run: `pnpm vitest run packages/ui/test/controls.test.tsx -t "Radix|输入法|非受控输入"`

  Expected: PASS。

### Task 2: Apple 风格焦点与状态样式

**Files:**

- Modify: `packages/ui/src/styles.css`
- Test: `packages/ui/test/controls.test.tsx`

**Interfaces:**

- Consumes: Task 1 产生的 `.ny-input`、`.ny-clear` DOM 结构。
- Produces: 默认、hover、focus、disabled、readonly 状态的视觉样式。

- [ ] **Step 1: 写失败测试**

  在组件测试中断言 focus 后输入节点带有 `ny-input` 类名且清空按钮保持独立 button 语义，避免 CSS 重构误伤 DOM 契约。

- [ ] **Step 2: 运行测试确认失败**

  Run: `pnpm vitest run packages/ui/test/controls.test.tsx -t "Apple"`

  Expected: FAIL，测试名称尚不存在或样式契约尚未建立。

- [ ] **Step 3: 实现样式**

  保留现有尺寸和主题变量。聚焦时将边框切换为 `var(--ny-ink)`，把焦点轮廓贴近边框，使用柔和的主题色 halo。禁用态降低对比度并禁用光标，readonly 保留可读表面和文本选择。

- [ ] **Step 4: 运行完整测试**

  Run: `pnpm test`

  Expected: 全部测试通过。

### Task 3: 构建与文档页面验收

**Files:**

- Modify: `pnpm-lock.yaml` if dependency resolution updates it.

- [ ] **Step 1: 构建组件包**

  Run: `pnpm build:ui`

  Expected: TypeScript declaration、ESM/CJS 和 CSS 构建成功。

- [ ] **Step 2: 启动文档页面并检查 Input 示例**

  Run: `pnpm --filter @nyaapet/docs exec vite --host 127.0.0.1 --port 5173`

  Expected: Vite ready at `http://127.0.0.1:5173/`，`#input` 示例可显示并聚焦。

- [ ] **Step 3: 检查 git diff**

  Run: `git diff --check && git status --short`

  Expected: 无空白错误，只有本次 Input 相关文件发生变化。

### Task 4: 表单控件迁移

**Files:**

- Modify: `packages/ui/src/forms/Form.tsx`
- Modify: `packages/ui/src/forms/Input.tsx`
- Modify: `packages/ui/src/forms/Select.tsx`
- Modify: `packages/ui/src/forms/DatePicker.tsx`
- Test: `packages/ui/test/forms/*.test.tsx`, `packages/ui/test/controls.test.tsx`

- [ ] 用现有 Radix primitives 或原生 React/DOM 替换表单控件的 rc-component 依赖。
- [ ] 保留表单注册、输入清空、选择、日期值和 locale 的公开行为。
- [ ] 运行表单测试和完整测试。

### Task 5: 展示、表格和弹层迁移

**Files:**

- Modify: `packages/ui/src/display/disclosure.tsx`
- Modify: `packages/ui/src/table/Table.tsx`
- Modify: `packages/ui/src/table/Pagination.tsx`
- Modify: `packages/ui/src/overlays/dialog.tsx`
- Modify: `packages/ui/src/overlays/floating.tsx`
- Test: 对应 `packages/ui/test` 测试文件

- [ ] 用本地实现替换 collapse、image、tabs、table、pagination、dialog、menu 和 trigger 的 rc-component 依赖。
- [ ] 保留键盘、焦点、Portal、排序、分页和弹层关闭行为。
- [ ] 运行对应测试和完整测试。

### Task 6: 依赖清理

**Files:**

- Modify: `packages/ui/package.json`
- Modify: `pnpm-lock.yaml`

- [ ] 移除全部 `@rc-component/*` 依赖和锁文件条目。
- [ ] 保留 `@radix-ui/react-primitive` 及项目仍使用的 Radix 包。
- [ ] 运行 `rg -n "@rc-component|rc-component" packages apps pnpm-lock.yaml`，结果为空。
