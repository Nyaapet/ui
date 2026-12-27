# 全组件审查与修复实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 对 `@nyaapet/ui` 全部公开控件进行行为、视觉、键盘、无障碍和文档页面审查，修复可复现问题并明确剩余兼容差异。

**Architecture:** 组件继续采用 shadcn/ui 的本地源码所有权模式。交互优先使用 Radix primitives 或原生 DOM，视觉统一使用现有 `ny-ui` token 和 Apple 风格状态。审查以公开导出、文档示例和组件测试为边界，不以实现库名称替代行为验收。

**Tech Stack:** React 19, TypeScript 6, Radix UI, Vitest, Testing Library, Vite, CSS layers。

**Spec:** `docs/superpowers/specs/2026-12-27-radix-apple-input-design.md`

## 审查标准

- 默认、hover、focus、disabled、readonly、error、loading 状态视觉一致。
- 鼠标、键盘、Escape、Tab、方向键和 Enter 行为符合控件语义。
- 受控与非受控值、表单 reset、表单提交和回调行为一致。
- Portal、定位、碰撞、滚动锁、焦点捕获和焦点恢复可验证。
- ARIA role、name、state、label、describedby 和当前项语义完整。
- 文档示例在真实浏览器页面中可见且没有原生样式残留。

## 阶段

### 阶段 1：建立基线

- [ ] 列出 `packages/ui/src/index.ts` 和子入口的全部公开导出。
- [ ] 为每个导出建立文档示例、现有测试、键盘路径和视觉状态记录。
- [ ] 运行 `pnpm test`、`pnpm typecheck`、`pnpm format:check` 和 `pnpm build`，记录基线结果。
- [ ] 通过真实浏览器检查至少 `Input`、`TextInput`、`Select`、`DatePicker`、`Cascader`、`MultiSelect`、`Table`、`Modal`、`Drawer`、`Tooltip`、`Popover`、`Dropdown`、`Image`。

### 阶段 2：表单与基础控件

- [ ] 修复 Input、TextInput、TextArea、InputNumber 的 class、尺寸、焦点、清空、suffix/prefix 和键盘行为。
- [ ] 修复 Select、MultiSelect、AutoComplete、Cascader 的弹层、键盘导航、选中态、disabled 和 outside click。
- [ ] 修复 DatePicker、RangePicker 的日历面板、月份导航、日期选择、范围选择、清空和 locale。
- [ ] 修复 Form、Form.List、校验消息、表单 reset、受控字段和 aria-describedby。
- [ ] 为每个修复添加行为测试或页面验收记录。

### 阶段 3：展示、表格与导航

- [ ] 审查 Tabs、Collapse、Image、Table、Pagination、Breadcrumb、StepNav、List、Card 和 Empty 状态。
- [ ] 修复表格排序、分页、选择、展开行、responsive、空状态和键盘可达性。
- [ ] 修复图片预览的 Portal、焦点、ESC、切换、缩放和旋转。
- [ ] 修复 Tabs 和 Collapse 的 roving focus、ARIA 关联和受控状态。

### 阶段 4：弹层与交互

- [ ] 修复 Tooltip、Popover、Popconfirm、Dropdown 的 placement、collision、Portal、hover/focus/click、ESC 和 outside click。
- [ ] 修复 Modal、Drawer、Feedback 的 focus trap、焦点恢复、滚动锁、mask、destroyOnHidden 和异步状态。
- [ ] 审查 FloatingPanel、SearchFilters、FilterForm、SortableTabs、SortableTableRow、ProgressChecklist 和文件媒体控件。

### 阶段 5：统一验收

- [ ] 每个修复拥有最小回归测试。
- [ ] `pnpm test` 全部通过。
- [ ] `pnpm typecheck` 全部通过。
- [ ] `pnpm format:check` 全部通过。
- [ ] `pnpm build` 全部通过。
- [ ] `rg -n '@rc-component|rc-component' packages apps pnpm-lock.yaml` 无结果。
- [ ] 文档站真实页面抽查无明显原生 input、button、select 样式残留。
- [ ] 输出已修复问题、已知限制和后续兼容差异。

## 极端压力场景矩阵

### 嵌套菜单与浮层

- 三层 submenu 连续 ArrowRight、ArrowLeft、Escape 后焦点回到父级
- 禁用 submenu、空 submenu 和混合 group 不占用 roving focus
- Tooltip、Popover、Dropdown 嵌套时，鼠标从 trigger 移入 popup 不提前关闭
- popup 靠近四个视口边缘时自动翻转或收缩，滚动和 resize 后重新定位
- Dialog 内的 dropdown 仍在同一 focus boundary 内，ESC 只关闭最内层

### 日期与范围

- `disabledDate` 跨月、月底和范围中间日期保持不可选
- `showTime` 的 `minuteStep`、跨午夜和受控回写
- `LocaleProvider` 在四种 locale 下更新按钮、月份和清空提示
- RangePicker 先选结束日期、跨月、清空和 Escape 回焦

### 选择与媒体焦点

- MultiSelect outside click、异步 options 替换、受控值回写和 IME 输入
- AutoComplete 候选列表变化、Enter 选择、Escape 关闭和触发器回焦
- Image PreviewGroup 多图切换、缩放、ESC、卸载和嵌套 Portal 焦点恢复
