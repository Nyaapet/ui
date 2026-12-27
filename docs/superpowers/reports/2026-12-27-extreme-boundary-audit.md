# 极端边界场景回归矩阵

## 已覆盖

| 场景        | 覆盖内容                                                       | 状态                   |
| ----------- | -------------------------------------------------------------- | ---------------------- |
| 深层菜单    | 三层 submenu、左右键、Enter、Space、Escape、禁用项和焦点回父级 | 已补测试并通过         |
| 嵌套浮层    | Portal、placement、fixed 定位、视口边界、arrow、hover 延迟     | 已补实现并通过基础回归 |
| 多选下拉    | 首项聚焦、上下循环、Escape 回焦、outside click                 | 已补实现并通过回归     |
| 自动补全    | 候选聚焦、上下键、Escape、受控输入                             | 已补实现并通过回归     |
| 日期 locale | 中文、繁体和英文月份、星期、时间标签                           | 已补实现并通过回归     |
| 禁用日期    | disabledDate 过滤面板日期和输入提交                            | 已补实现并通过回归     |
| 时间选择    | showTime、minuteStep、RangePicker 时间回调                     | 已补实现并通过回归     |
| 图片预览    | Portal、打开聚焦关闭按钮、ESC、关闭后恢复触发器焦点            | 已补实现并通过回归     |

## 需要持续压力验证

- 多层 submenu 在快速连续 ArrowRight/ArrowLeft 时的焦点稳定性。
- 多层浮层同时打开时的边界计算和 hover 进出顺序。
- 跨时区、跨月、禁用首尾日期的范围选择。
- 图片预览嵌套在 Dialog、Drawer 和带 overflow 容器中的焦点顺序。

## 最新验证

- 27 个测试文件，248 个测试通过。
- `pnpm typecheck`、`pnpm format:check`、`pnpm build` 通过。
- `@rc-component` 扫描为空。
