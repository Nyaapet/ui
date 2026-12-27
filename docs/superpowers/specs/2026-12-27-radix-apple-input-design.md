# Radix Apple 风格 Input 设计

## 意图

把组件库从 `@rc-component/*` 迁移到 shadcn/ui 风格的本地组件源码。交互层使用 Radix Primitive、现有 Radix 控件和原生 React/DOM，基础 `Input` 使用 Radix Primitive 二次封装。保留现有公开 API、表单行为和示例，视觉上采用接近 Apple 文本字段的轻量边框、蓝色聚焦边框和柔和焦点环。

## 目标

- 使用 `@radix-ui/react-primitive` 的 `Primitive.input` 和 `Primitive.button` 渲染输入节点与清空按钮。
- 移除 `@rc-component/cascader`、`collapse`、`dialog`、`form`、`image`、`input`、`input-number`、`menu`、`pagination`、`picker`、`select`、`table`、`tabs` 和 `trigger` 的运行时与类型依赖。
- 用现有 Radix primitives 或原生 React/DOM 实现这些公开控件的必要交互，保持现有导出、属性和示例可运行。
- 采用 shadcn/ui 的本地源码所有权模式，不引入 shadcn 运行时包，不把样式决策交给第三方主题。
- 保持 `Input` 的原生 input 属性、ref、受控与非受控行为、表单 reset、Escape 清空和输入法组词保护。
- 聚焦时使用主题 accent 的蓝色边框和柔和外环，避免当前硬直的分离式蓝色轮廓。
- 保持禁用、只读、前置图标和清空按钮的可访问性。

## 非目标

- 不引入 shadcn、Radix Themes 或新的全局设计系统。
- 不破坏现有 `InputProps` 或改变现有导出名称。

## 方案

采用 Radix Primitive 作为底层节点。Radix 没有专门的 Input 组件，`Primitive.input` 能提供统一的 ref、属性和元素组合能力，同时保留原生 HTML input 的语义。`Primitive.button` 用于清空操作，避免手写底层元素类型分支。

基础 Input 的行为逻辑继续留在 `packages/ui/src/input.tsx`。表单、展示、表格和弹层迁移在各自源文件内完成，视觉调整集中在现有 CSS 文件，依赖清理同步更新 `packages/ui/package.json` 和 `pnpm-lock.yaml`，通过完整组件测试和 UI 构建验证。

## 视觉决策

- 默认状态使用浅色表面、低对比灰色边框和现有主题圆角。
- `:focus` 改为主题蓝色边框，`outline` 使用相同 accent 并贴近边框，减少当前 2px 间隔造成的悬浮感。
- 保留清晰焦点指示，避免用 `outline: none` 破坏键盘可用性。
- 清空按钮继续使用独立可聚焦的按钮，并在鼠标按下时保持输入焦点。
