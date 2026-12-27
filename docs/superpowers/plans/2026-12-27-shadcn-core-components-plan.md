# shadcn Core Components Migration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** 让 Nyaapet UI 覆盖 shadcn/ui 官方核心 Components 列表，并以 Apple 风格主题 token 统一视觉状态。

**Architecture:** shadcn 组件源码作为本地基础层，现有 Nyaapet API 通过薄适配层保持兼容。交互优先复用 Radix primitives，已有组件优先映射到官方名称，缺失组件按官方组件边界补齐。Apple 风格集中在 token 和组件基础样式层，避免每个组件重复定义视觉规则。

**Tech Stack:** React 19, TypeScript 6, Radix UI, shadcn/ui component source patterns, Vitest, Testing Library, Vite, CSS layers。

**Spec:** 官方核心 Components 列表，不包含 AI Elements、Blocks 和社区组件。来源为 shadcn/ui 官方 Components 页面。

## Global Constraints

- 公开组件优先保持现有 Nyaapet API 兼容。
- shadcn 组件源码放在仓库内，运行时不依赖 shadcn CLI。
- 不引入 Tailwind 作为额外全局样式系统，Apple 视觉使用现有 CSS token。
- Button、Input、Select 等基础控件只保留一套基础实现，旧 API 通过适配层保留。
- 每个迁移批次拥有最小行为测试和类型检查。

## Component Inventory

### Existing mappings

- Button → `Button`
- Input/Textarea → `Input`, `TextArea`
- Checkbox → `Checkbox`
- Radio Group → `RadioGroup`
- Select/MultiSelect → `Select`
- Popover → `Popover`
- Dialog/Modal → `Dialog`
- Drawer → `Drawer`
- Slider → `Slider`
- Switch → `Switch`
- Tabs → `Tabs`
- Table → `Table`
- Pagination → `Pagination`
- Progress → `Progress`
- Skeleton → `Skeleton`
- Tooltip → `Tooltip`
- Avatar/Badge/Breadcrumb/Card/Empty/Typography → existing display primitives

### Missing or incomplete core components

Accordion, Alert Dialog, Aspect Ratio, Attachment, Button Group, Calendar, Carousel, Chart, Code Block, Collapsible, Combobox, Command, Context Menu, Data Table, Date Picker, Direction, Dropdown Menu, Field, Hover Card, Input Group, Input OTP, Item, Kbd, Label, Marker, Menubar, Navigation Menu, Native Select, Questionnaire, Resizable, Scroll Area, Separator, Sheet, Sidebar, Spinner, Toast, Toggle, Toggle Group, Trace, and remaining official aliases.

## Tasks

### Task 1: Establish the shadcn source layer

- [x] Move the current Button adapter onto the local shadcn source pattern.
- [x] Add shared `cn`, variant, Slot, and primitive conventions.
- [x] Define Apple color, spacing, radius, focus, motion, and touch-target tokens.
- [x] Remove duplicate Button base behavior from the public path.

### Task 2: Normalize existing component aliases

- [x] Export official shadcn names alongside existing Nyaapet names.
- [x] Add compatibility aliases without duplicating implementations.
- [ ] Add a core component inventory test that verifies every official name is exported or explicitly marked pending.

### Task 3: Add missing primitive components in batches

- [ ] Batch A covers Accordion, Collapsible, Alert Dialog, Calendar, and Date Picker.
- [ ] Batch B covers Command, Combobox, Context Menu, Dropdown Menu, Menubar, Navigation Menu, and Hover Card.
- [ ] Batch C covers Aspect Ratio, Attachment, Button Group, Field, Input Group, Input OTP, Item, Kbd, Label, Marker, Native Select, Separator, Spinner, Toggle, and Toggle Group.
- [ ] Batch D covers Carousel, Chart, Code Block, Data Table, Direction, Questionnaire, Resizable, Scroll Area, Sheet, Sidebar, Toast, and Trace.

### Task 4: Apple theme pass

- [ ] Apply shared Apple colors and contrast rules to all core components.
- [ ] Apply 44px touch targets to interactive controls.
- [ ] Apply pressed, focus-visible, disabled, loading, dark-mode, and reduced-motion states.
- [ ] Verify narrow layouts and long labels at 320px and 375px.

### Task 5: Verification

- [ ] Run `pnpm test`.
- [ ] Run `pnpm typecheck`.
- [ ] Run `pnpm format:check`.
- [ ] Run `pnpm build`.
- [ ] Run browser checks for the docs catalog and representative components.
