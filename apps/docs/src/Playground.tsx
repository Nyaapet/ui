import { useState, type ReactNode } from "react";
import { Check, Eye, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import {
  Button,
  Input,
  Select,
  Slider,
  Switch,
  Theme,
  type ThemeProps,
} from "@nyaapet/ui";
import { Code } from "./Code";

type Kind = "button" | "input" | "select" | "theme";
const colors = [
  ["蓝色", "#007aff"],
  ["紫色", "#8355dc"],
  ["玫红", "#df3c78"],
  ["橙色", "#f07817"],
  ["青绿", "#008c7c"],
] as const;
const options = [
  { value: "name", label: "按名称" },
  { value: "date", label: "按日期" },
  { value: "size", label: "按大小" },
];
const longButtonLabel = "这是一个用于验证窄屏换行和触控区域的超长按钮文案示例";
const defaultState = {
  disabled: false,
  loading: false,
  clear: true,
  readOnly: false,
  leading: false,
  accent: "#007aff",
  radius: 9,
  density: "regular" as NonNullable<ThemeProps["density"]>,
};
type Settings = typeof defaultState;
const api = {
  button: [
    [
      "variant",
      '"primary" | "default" | "ghost"',
      "按钮外观，默认为 default。",
    ],
    [
      "type",
      '"button" | "submit" | "reset"',
      "默认为 button，提交表单时设置为 submit。",
    ],
    ["loading", "boolean", "显示进度指示并阻止重复操作。"],
    ["disabled", "boolean", "禁用按钮。"],
  ],
  input: [
    ["value", "string", "受控值，与 onChange 配合。"],
    ["onChange", "ChangeEventHandler", "接收原生输入事件。"],
    ["allowClear", "boolean", "支持清空按钮和 Escape 键。"],
    ["clearLabel", "string", "清空按钮的无障碍名称。"],
    ["leadingIcon", "ReactNode", "输入框前置装饰图标。"],
    ["wrapperClassName", "string", "设置外层容器的类名。"],
  ],
  select: [
    [
      "options",
      "SelectOption[]",
      "每项提供唯一非空字符串 value、label 和可选的 disabled。",
    ],
    ["value", "string", "受控的选中项。"],
    ["defaultValue", "string", "首次渲染时的选中项。"],
    ["onChange", "(value: string) => void", "选中时返回对应的字符串值。"],
    ["placeholder", "string", "尚未选择时显示的文案。"],
  ],
  theme: [
    ["mode", '"system" | "light" | "dark"', "明暗偏好，默认继承上级主题。"],
    ["accent", "string", "六位十六进制颜色。根据背景调整可读性。"],
    ["radius", "number", "圆角半径，单位为 px。"],
    [
      "density",
      '"compact" | "regular" | "comfortable"',
      "紧凑、常规或宽松的控件尺寸。",
    ],
    ["fontFamily", "string", "覆盖默认系统字体。"],
  ],
};
function Toggle({
  label,
  checked,
  change,
}: {
  label: string;
  checked: boolean;
  change: (checked: boolean) => void;
}) {
  return (
    <label className="option">
      {label}
      <Switch aria-label={label} checked={checked} onChange={change} />
    </label>
  );
}

function buildExample(kind: Kind, s: Settings, mode: ThemeProps["mode"]) {
  const theme =
    kind === "theme" || s.accent !== defaultState.accent || mode !== "system";
  const attrs = [s.disabled && "disabled", s.loading && "loading"]
    .filter(Boolean)
    .map((v) => " " + v)
    .join("");
  const items = {
    button: [
      '<Button variant="primary"' + attrs + ">主要按钮</Button>",
      "<Button" + attrs + ">默认按钮</Button>",
      '<Button variant="ghost"' + attrs + ">文字按钮</Button>",
      '<Button className="sample-long-button"' +
        attrs +
        ">" +
        longButtonLabel +
        "</Button>",
    ],
    input: [
      "<Input",
      '  aria-label="文件名"',
      '  placeholder="输入文件名"',
      ...(s.clear ? ["  allowClear"] : []),
      ...(s.leading
        ? [
            "  leadingIcon={",
            '    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">',
            '      <circle cx="6.5" cy="6.5" r="5" />',
            '      <path d="m10 10 4 4" strokeLinecap="round" />',
            "    </svg>",
            "  }",
          ]
        : []),
      ...(s.readOnly ? ["  readOnly"] : []),
      ...(s.disabled ? ["  disabled"] : []),
      "/>",
    ],
    select: [
      "<Select",
      '  aria-label="排序方式"',
      '  defaultValue="name"',
      ...(s.disabled ? ["  disabled"] : []),
      "  options={[",
      ...options.map(
        (o) => '    { value: "' + o.value + '", label: "' + o.label + '" },',
      ),
      "  ]}",
      "/>",
    ],
    theme: [
      '<Input aria-label="文件名" placeholder="输入文件名" allowClear />',
      '<Button variant="primary">保存</Button>',
    ],
  }[kind];
  const imports =
    {
      button: "Button",
      input: "Input",
      select: "Select",
      theme: "Button, Input",
    }[kind] + (theme ? ", Theme" : "");
  const wrapper = theme ? "Theme" : "div";
  const config = theme
    ? ' mode="' +
      mode +
      '" accent="' +
      s.accent +
      '"' +
      (kind === "theme"
        ? " radius={" + s.radius + '} density="' + s.density + '"'
        : "")
    : "";
  const open =
    "<" +
    wrapper +
    config +
    ' style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>';
  const content =
    kind === "input" || kind === "select"
      ? items
      : [open, ...items.map((i) => "  " + i), "</" + wrapper + ">"];
  const body =
    theme && (kind === "input" || kind === "select")
      ? ["<Theme" + config + ">", ...items.map((i) => "  " + i), "</Theme>"]
      : content;
  return [
    '"use client";',
    "",
    "import { " + imports + ' } from "@nyaapet/ui";',
    'import "@nyaapet/ui/styles.css";',
    "",
    "export default function Example() {",
    "  return (",
    ...body.map((l) => "    " + l),
    "  );",
    "}",
  ].join("\n");
}

export function Playground({
  kind,
  mode,
}: {
  kind: Kind;
  mode: NonNullable<ThemeProps["mode"]>;
}) {
  const [s, set] = useState(defaultState);
  const [revision, reset] = useState(0);
  const [feedback, report] = useState("");
  function update(patch: Partial<Settings>) {
    set((prev) => ({ ...prev, ...patch }));
    report("");
  }
  const variants = [
    ["primary", "主要按钮"],
    ["default", "默认按钮"],
    ["ghost", "文字按钮"],
  ] as const;
  function preview(): ReactNode {
    switch (kind) {
      case "input":
        return (
          <Input
            aria-label="文件名"
            placeholder="输入文件名"
            allowClear={s.clear}
            disabled={s.disabled}
            readOnly={s.readOnly}
            leadingIcon={s.leading ? <Search size={16} /> : undefined}
          />
        );
      case "select":
        return (
          <Select
            aria-label="排序方式"
            defaultValue="name"
            options={options}
            disabled={s.disabled}
          />
        );
      case "theme":
        return (
          <>
            <Input aria-label="文件名" placeholder="输入文件名" allowClear />
            <Button variant="primary" onClick={() => report("已点击保存")}>
              保存
            </Button>
          </>
        );
      case "button":
        return (
          <>
            {variants.map(([variant, name]) => (
              <Button
                key={name}
                variant={variant}
                disabled={s.disabled}
                loading={s.loading}
                onClick={() => report("已点击" + name)}
              >
                {name}
              </Button>
            ))}
            <Button
              className="sample-long-button"
              data-testid="button-long-label"
              disabled={s.disabled}
              loading={s.loading}
              onClick={() => report("已点击" + longButtonLabel)}
            >
              {longButtonLabel}
            </Button>
          </>
        );
    }
  }
  return (
    <>
      <section className="play">
        <div className="demo">
          <div className="demo-title">
            <Eye size={17} />
            实时预览
          </div>
          <Theme
            className={"sample sample-" + kind}
            mode={mode}
            accent={s.accent}
            radius={s.radius}
            density={s.density}
            key={revision}
          >
            {preview()}
          </Theme>
          <span role="status" className="feedback">
            {feedback}
          </span>
        </div>
        <Theme
          className="settings-theme"
          mode={mode}
          accent={s.accent}
          radius={s.radius}
          density={s.density}
        >
          <section className="settings">
            <div className="bar">
              <SlidersHorizontal size={16} />
              <h2>属性</h2>
              <Button
                type="button"
                variant="ghost"
                className="quiet"
                aria-label="重置示例"
                title="重置示例"
                onClick={() => {
                  set(defaultState);
                  report("");
                  reset((i) => i + 1);
                }}
              >
                <RotateCcw size={14} />
                重置
              </Button>
            </div>
            {kind === "theme" && (
              <>
                <label className="option">
                  圆角
                  <Slider
                    ariaLabelForHandle="圆角"
                    min={0}
                    max={22}
                    value={s.radius}
                    onChange={(radius) => update({ radius })}
                  />
                  <output>{s.radius}px</output>
                </label>
                <label className="option">
                  密度
                  <Select
                    aria-label="密度"
                    value={s.density}
                    options={[
                      { value: "compact", label: "紧凑" },
                      { value: "regular", label: "常规" },
                      { value: "comfortable", label: "宽松" },
                    ]}
                    onChange={(density) =>
                      update({ density: density as Settings["density"] })
                    }
                  />
                </label>
              </>
            )}
            {kind !== "theme" && (
              <Toggle
                label="禁用"
                checked={s.disabled}
                change={(disabled) => update({ disabled })}
              />
            )}
            {kind === "button" && (
              <Toggle
                label="加载中"
                checked={s.loading}
                change={(loading) => update({ loading })}
              />
            )}
            {kind === "input" && (
              <>
                <Toggle
                  label="允许清空"
                  checked={s.clear}
                  change={(clear) => update({ clear })}
                />
                <Toggle
                  label="前置图标"
                  checked={s.leading}
                  change={(leading) => update({ leading })}
                />
                <Toggle
                  label="只读"
                  checked={s.readOnly}
                  change={(readOnly) => update({ readOnly })}
                />
              </>
            )}
            <div className="option">
              主题色
              <div className="colors">
                {colors.map(([label, color]) => (
                  <button
                    key={color}
                    className="swatch"
                    title={label}
                    aria-label={label}
                    aria-pressed={color === s.accent}
                    style={{ backgroundColor: color }}
                    onClick={() => update({ accent: color })}
                  >
                    {color === s.accent && <Check size={13} strokeWidth={3} />}
                  </button>
                ))}
                <label className="picker" title="自定义颜色">
                  <input
                    type="color"
                    aria-label="自定义颜色"
                    value={s.accent}
                    onChange={(e) => update({ accent: e.target.value })}
                  />
                </label>
              </div>
            </div>
          </section>
        </Theme>
      </section>
      <h2 className="title">示例代码</h2>
      <Code text={buildExample(kind, s, mode)} />
      <h2 className="title">API</h2>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>属性</th>
              <th>类型</th>
              <th>说明</th>
            </tr>
          </thead>
          <tbody>
            {api[kind].map(([name, type, hint]) => (
              <tr key={name}>
                <td>
                  <code>{name}</code>
                </td>
                <td>
                  <code>{type}</code>
                </td>
                <td>{hint}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
