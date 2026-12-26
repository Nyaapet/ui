# Nyaapet UI

带有明暗主题和交互示例的 React 19 基础组件库。文档站提供 95 个独立示例，涵盖基础输入、表单、数据表格、布局、弹层、反馈、文件选择和键盘排序。组件提供 TypeScript 声明和独立样式，使用方无需配置 Tailwind 或扫描源码。

## 运行文档站

使用 Node.js 24.19.0 和 pnpm 10.33.0。在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

在终端显示的本地地址打开文档。通过侧栏或 `⌘ K` / `Ctrl K` 搜索组件，调节预览属性并复制完整示例。修改组件源码后，可另开终端运行 `pnpm build:ui` 刷新产物。

## 在项目中使用

当前为源码预览版。先在仓库根目录执行 `pnpm pack:ui`，再在 React 项目中使用 `pnpm add <压缩包路径>` 安装生成的 `artifacts/nyaapet-ui-0.2.0.tgz`。

```tsx
import { Button, Theme } from "@nyaapet/ui";
import "@nyaapet/ui/styles.css";

export default function Example() {
  return (
    <Theme mode="system" accent="#007aff" radius={9} density="regular">
      <Button variant="primary">保存</Button>
    </Theme>
  );
}
```

样式在应用入口引入一次即可。组件默认跟随系统明暗偏好。`Theme` 支持局部嵌套，选择菜单跟随所在区域。用 `accent` 指定六位十六进制颜色，库会按亮度调整按钮背景和文字颜色。用 `density` 选择 `compact`、`regular` 或 `comfortable`，也可以用 `fontFamily` 设置字体。

- `Button` 默认不提交表单。使用 `type="submit"` 提交，`loading` 期间阻止点击。
- `Input` 支持原生输入事件、受控值和默认值。启用 `allowClear` 后可用 Escape 清空，组词期间保留输入。
- `Select` 使用 `{ value, label, disabled? }` 选项。每个值必须是唯一的非空字符串。用方向键移动、Enter 选择、Escape 取消。

## 如何选择组件

| 使用场景           | 入口                                                                                     |
| ------------------ | ---------------------------------------------------------------------------------------- |
| 原生文本输入、单选 | `Input`、`Select`                                                                        |
| 组合输入与多选     | `TextInput.Search`、`TextInput.TextArea`、`InputNumber`、`MultiSelect`、`Cascader.Panel` |
| 表单与日期         | `Form.Item`、`Form.List`、`DatePicker`、`DatePicker.RangePicker`                         |
| 选择与调节         | `Checkbox.Group`、`Radio.Group`、`Segmented`、`Switch`、`Slider`、`ColorPicker`          |
| 表格与导航         | `Table`、`Pagination`、`Tabs`、`Breadcrumb`、`StepNav`                                   |
| 弹层与消息         | `Modal`、`Drawer`、`Dropdown`、`Popover`、`Tooltip`、`App.useApp()`                      |
| 排序与文件         | `SortableTabs`、`useSortableRows`、`FilePicker`、`FileDropZone`、`Image`                 |

`MultiSelect` 延续选择菜单的可配置模式。需要多选时设置 `mode="multiple"`。`ConfigProvider` 可以为一组控件设置默认禁用状态。`LocaleProvider` 接受 `zh-Hans`、`zh-Hant`、`en-GB` 或 `en-US`，通过 `overrides` 替换内置提示。文件选择只回传浏览器中的文件对象，上传和存储由使用方负责。

Next.js App Router 可直接使用顶层导出的组件。在访问 `Form.Item` 等子组件、使用钩子或传入回调时，在文件第一行写 `"use client"`。日期值使用 Day.js 对象。示例使用的组件名和 API 见[公共入口](packages/ui/src/index.ts)。

## 开发与验证

```sh
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
pnpm pack:ui
node scripts/check-package.mjs
```

- [组件源码](packages/ui/src) 维护公共 API 和样式。新增行为时补充键盘、焦点和表单测试。
- [组件文档](apps/docs/src) 只使用公开入口和虚构示例。业务规则、用户数据和外部服务配置留在使用方。
- [版本记录](CHANGELOG.md) 说明公开 API 的变化。

## 部署文档

在 Vercel 中将仓库根目录作为独立项目入口。[构建配置](vercel.json) 先构建组件包，再输出静态站点到 `apps/docs/dist`。PR 使用预览环境，正式站选择与已发布包一致的版本。文档构建不发布 npm 包，也不需要发布凭据。

## 许可证

[MIT](LICENSE)。部分通用控件保留 [ISC 声明](packages/ui/NOTICE)。交互组件使用 Radix UI 和 React Component，图标使用 Lucide。
