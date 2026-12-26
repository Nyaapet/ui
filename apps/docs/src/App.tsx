import { useState, useEffect, useRef } from "react";
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  ChevronsUpDown,
  History,
  Monitor,
  Moon,
  MousePointerClick,
  Palette,
  PanelLeft,
  Search,
  Sun,
  TextCursorInput,
} from "lucide-react";
import pkg from "@nyaapet/ui/package.json";
import { Playground } from "./Playground";
import { Code } from "./Code";

import { examples, CatalogExample } from "./Catalog";
const startingPages = [
  {
    id: "start",
    name: "快速开始",
    icon: BookOpen,
    group: "使用指南",
    description: "在 React 19 项目中使用 Nyaapet UI。",
  },
  {
    id: "theme",
    name: "主题定制",
    icon: Palette,
    group: "使用指南",
    description: "用 Theme 为整个项目或页面中的一小块区域设置外观。",
  },
  {
    id: "history",
    name: "更新日志",
    icon: History,
    group: "使用指南",
    description: "查看每个版本的组件与主题变化。",
  },
  {
    id: "button",
    name: "Button 按钮",
    icon: MousePointerClick,
    group: "基础组件",
    description: "触发一个操作，例如提交表单、保存修改或打开对话框。",
  },
  {
    id: "input",
    name: "Input 输入框",
    icon: TextCursorInput,
    group: "基础组件",
    description: "输入单行文本，支持一键清空、只读状态和前置图标。",
  },
  {
    id: "select",
    name: "Select 选择器",
    icon: ChevronsUpDown,
    group: "基础组件",
    description: "从一组选项中选择一项，支持方向键导航和键入查找。",
  },
] as const;
const pages = [...startingPages, ...examples];
const groups = [...new Set(pages.map((p) => p.group))];
const modes = [
  ["light", "浅色", Sun],
  ["dark", "深色", Moon],
  ["system", "跟随系统", Monitor],
] as const;
type Mode = (typeof modes)[number][0];
function currentPage() {
  return pages.find((p) => p.id === location.hash.slice(1)) ?? startingPages[3];
}
function readMode(): Mode {
  try {
    const saved = localStorage.getItem("nyaapet-ui-mode");
    return modes.find(([v]) => v === saved)?.[0] ?? "system";
  } catch {
    return "system";
  }
}

export function App() {
  const [page, setPage] = useState(currentPage);
  const [query, search] = useState("");
  const [mode, setMode] = useState<Mode>(readMode);
  const [open, toggle] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const selected = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (query) return;
    const link = selected.current;
    if (!link) return;
    const rect = link.getBoundingClientRect();
    if (rect.top < 132 || rect.bottom > window.innerHeight)
      link.scrollIntoView({ block: "center" });
  }, [page, query, open]);

  useEffect(() => {
    function sync() {
      setPage(currentPage());
      toggle(false);
      search("");
      document.documentElement.scrollTop = 0;
    }
    function keys(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggle(true);
        requestAnimationFrame(() => field.current?.focus());
      } else if (e.key === "Escape" && !e.defaultPrevented) toggle(false);
    }
    window.addEventListener("hashchange", sync);
    window.addEventListener("keydown", keys);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("keydown", keys);
    };
  }, []);
  useEffect(() => {
    document.title = page.name + " · Nyaapet UI";
  }, [page]);
  useEffect(() => {
    document.documentElement.dataset.mode = mode;
    try {
      localStorage.setItem("nyaapet-ui-mode", mode);
    } catch {
      /* 隐私模式下保留本次选择。 */
    }
  }, [mode]);
  const filtered = pages.filter((p) =>
    (p.name + p.id + p.group)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="site" data-open={open}>
      <a
        className="skip"
        href="#content"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById("content")?.focus();
        }}
      >
        跳至内容
      </a>
      <header className="top">
        <a className="brand" href="#button" onClick={() => toggle(false)}>
          <img width="30" height="30" alt="" src="/mark.svg" />
          Nyaapet UI
        </a>
        <button
          className="icon menu-toggle"
          aria-label="文档导航"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          <PanelLeft />
        </button>
        <div className="crumb">
          {page.group}
          <ChevronRight size={14} />
          <span>{page.name}</span>
        </div>
        <div className="mode" aria-label="外观" role="group">
          {modes.map(([key, label, Icon]) => (
            <button
              className="icon"
              key={key}
              title={label}
              aria-label={label}
              aria-pressed={mode === key}
              onClick={() => setMode(key)}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
        <a
          className="github"
          href="https://github.com/Nyaapet/ui"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <ArrowUpRight size={15} />
        </a>
      </header>
      {open && (
        <button
          className="scrim"
          onClick={() => toggle(false)}
          aria-label="关闭导航"
        />
      )}
      <nav className="docs-nav" aria-label="目录">
        <div className="search-wrap">
          <div className="search">
            <Search size={16} />
            <input
              ref={field}
              type="search"
              aria-label="搜索文档"
              placeholder="搜索文档"
              value={query}
              onChange={(e) => search(e.target.value)}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "Escape" && query) {
                  e.preventDefault();
                  search("");
                }
                if (e.key === "Enter" && filtered[0]) {
                  location.hash = filtered[0].id;
                  search("");
                  toggle(false);
                }
              }}
            />
            {!query && (
              <kbd>{/Mac/.test(navigator.platform) ? "⌘" : "Ctrl"} K</kbd>
            )}
          </div>
        </div>
        {groups.map((group) => {
          const matches = filtered.filter((p) => p.group === group);
          return (
            matches.length > 0 && (
              <section key={group}>
                <h2>{group}</h2>
                {matches.map((item) => {
                  const { name, id } = item;
                  const Icon = "icon" in item ? item.icon : null;
                  return (
                    <a
                      ref={id === page.id ? selected : undefined}
                      href={"#" + id}
                      key={id}
                      aria-current={id === page.id ? "page" : undefined}
                      onClick={() => {
                        search("");
                        toggle(false);
                      }}
                    >
                      {Icon && <Icon size={17} />}
                      {name}
                    </a>
                  );
                })}
              </section>
            )
          );
        })}
        {!filtered.length && <p role="status">没有匹配的文档</p>}
        <div className="release">
          <span>v{pkg.version}</span>
          <span>MIT</span>
        </div>
      </nav>
      <main tabIndex={-1} id="content">
        <article>
          <h1>{page.name}</h1>
          <p className="intro">{page.description}</p>
          {"component" in page ? (
            <CatalogExample
              key={page.id}
              component={page.component}
              mode={mode}
            />
          ) : page.id === "start" ? (
            <GettingStarted />
          ) : page.id === "history" ? (
            <section className="guide">
              <h2>
                v{pkg.version} <small>预览版</small>
              </h2>
              <ul>
                <li>
                  新增表单、表格、弹层、反馈、媒体和排序等组件，提供{" "}
                  {examples.length} 个独立示例。
                </li>
                <li>
                  可通过 ConfigProvider 统一控件状态，LocaleProvider
                  定制通用文案。
                </li>
              </ul>
              <h2>v0.1.0</h2>
              <ul>
                <li>新增 Button、Input 和 Select 三个基础组件。</li>
                <li>
                  支持系统明暗偏好、局部主题、自定义主题色、圆角、字体与控件密度。
                </li>
              </ul>
            </section>
          ) : (
            <Playground key={page.id} kind={page.id} mode={mode} />
          )}
        </article>
      </main>
    </div>
  );
}

function GettingStarted() {
  return (
    <section className="guide">
      <h2>本地安装</h2>
      <p>
        从源码构建预览版。进入仓库根目录，使用 Node.js 24 和 pnpm 10.33.0
        执行以下命令。
      </p>
      <Code
        language="Shell"
        text={"pnpm install --frozen-lockfile\npnpm pack:ui"}
      />
      <p>在你的项目中安装生成的压缩包，将路径替换为本机的实际位置。</p>
      <Code
        language="Shell"
        text={"pnpm add ./artifacts/nyaapet-ui-" + pkg.version + ".tgz"}
      />
      <h2>使用组件</h2>
      <p>
        在应用入口引入一次样式。使用 Next.js 时，在客户端组件中绑定交互事件。
      </p>
      <Code
        text={
          'import { Button } from "@nyaapet/ui";\nimport "@nyaapet/ui/styles.css";\n\nexport default function Example() {\n  return <Button variant="primary">保存</Button>;\n}'
        }
      />
      <p>
        可在<a href="#theme">主题定制</a>中试用不同的外观配置。
      </p>
    </section>
  );
}
