# @nyaapet/ui

支持明暗模式、局部主题和键盘操作的 React 19 基础组件。使用 TypeScript 编写。

```tsx
import { Button, Input, Select, Theme } from "@nyaapet/ui";
import "@nyaapet/ui/styles.css";

export function Example() {
  return (
    <Theme mode="system" accent="#007aff">
      <Input aria-label="名称" allowClear />
      <Select
        aria-label="排序"
        options={[
          { value: "date", label: "日期" },
          { value: "name", label: "名称" },
        ]}
        defaultValue="date"
      />
      <Button variant="primary">确定</Button>
    </Theme>
  );
}
```

在 Next.js 中，请在客户端组件内绑定事件。每个项目只需引入一次样式。
按钮默认 `type="button"`，提交表单请显式设置 `type="submit"`。单选项的值必须是非空且唯一的字符串。

[源码和文档](https://github.com/Nyaapet/ui) · MIT
