# Nyaapet UI 全组件审查报告

## 审查范围

审查覆盖基础输入、表单、选择器、日期、级联、展示、Tabs、Collapse、图片、表格、分页、弹层、浮层、菜单、筛选、排序和文件媒体控件。审查依据是公开导出、文档示例、组件测试和本地浏览器页面。

## 本轮已修复

| 区域        | 修复内容                                                                          |
| ----------- | --------------------------------------------------------------------------------- |
| Input       | 恢复 Radix Primitive 节点 class，修复 Apple 风格焦点边框和环光                    |
| TextInput   | 恢复 `ny-ui-input` class，修复 affix wrapper 内部输入宽度、清空按钮和 suffix 布局 |
| InputNumber | 恢复内部输入 class 和控件样式                                                     |
| Select      | 改为本地 Popover 封装，修复选中态、弹层样式和分页 size changer                    |
| Cascader    | 从扁平叶子按钮改为多级列面板，保留父级展开和选中路径                              |
| DatePicker  | 增加 Popover 月历、月份导航、日期按钮和 RangePicker 基础范围选择                  |
| Form        | 使用本地 store/context，修复标签校验消息、字段绑定和表单 reset                    |
| Table       | 使用本地 table 结构，修复排序、分页、选择、展开和 Fragment key                    |
| Floating    | 增加 Portal、fixed 定位、placement 和基础视口边界计算                             |
| Dialog      | 增加标题可访问名称、基础 focus trap 和焦点恢复支持                                |
| Menu        | 增加 `selectedKeys` 的视觉和 ARIA 状态                                            |
| 依赖        | `@rc-component/*` 已从源码、依赖和锁文件移除                                      |

## 仍需继续补齐

| 区域          | 当前缺口                                                             | 风险                                             |
| ------------- | -------------------------------------------------------------------- | ------------------------------------------------ |
| Floating      | 基础 hover 保持、arrow、Portal、placement 和视口边界已经补齐         | 复杂嵌套 collision 和连续 hover 移动仍需压力验证 |
| Menu          | submenu、selected state、Arrow/Home/End 和基础左右键已补齐           | 多层 submenu 的完整 roving focus 仍需压力验证    |
| MultiSelect   | 打开聚焦、上下键、Escape、outside click 已补齐                       | 多层标签和异步选项的边界仍需验证                 |
| AutoComplete  | 候选聚焦、上下键、Enter、Escape 和基础关闭已补齐                     | 异步搜索、组合输入法和受控延迟仍需验证           |
| Image preview | PreviewLayer 已 Portal 到 body，打开聚焦关闭按钮，关闭恢复触发器焦点 | 多组图片和嵌套弹层的焦点顺序仍需压力验证         |
| DatePicker    | 月历、月份导航、范围选择、disabledDate 和 showTime 已补齐            | locale、时间精度和复杂范围边界仍需压力验证       |

## 验证结果

- `pnpm test` 通过，27 个测试文件，248 个测试
- `pnpm typecheck` 通过
- `pnpm format:check` 通过
- `pnpm build` 通过
- `@rc-component` 扫描为空
- 浏览器抽查已覆盖 Input、TextInput、Select、DatePicker、Cascader 和 Table

## 极端压力场景

- 三层 submenu 连续进入和返回时，焦点保持在当前菜单层，禁用项不会抢占焦点。
- Floating 在 top、bottom、left、right 贴边时使用 fixed 定位和视口夹紧，hover 进入浮层后不会立即关闭。
- MultiSelect 与 AutoComplete 打开后聚焦候选项，Escape 回到触发器，outside click 关闭弹层。
- DatePicker disabledDate 会阻止日期按钮，showTime 会显示时间输入，RangePicker 分别维护起止时间。
- Image preview 通过 body Portal 渲染，关闭按钮先获得焦点，关闭后回到原触发器。

## 结论

基础控件和主要页面视觉已经恢复到可用状态。复杂控件仍存在与原完整实现的行为差异，当前报告把这些差异明确列出，后续应按浮层、菜单、多选、自动补全和图片预览的顺序继续收口。
