import { useState, useEffect, type ComponentType } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { Theme, type ThemeProps } from "@nyaapet/ui";
import { Code } from "./Code";
import { formList } from "./examples/form-list";
import { displayList } from "./examples/display-list";

const demos = import.meta.glob<{ default: ComponentType }>("./examples/*.tsx");
const sources = import.meta.glob<string>("./examples/*.tsx", {
  query: "?raw",
  import: "default",
});
export const examples = [...formList, ...displayList].map((item) => ({
  ...item,
  id: item.id.toLowerCase(),
  component: item.id,
  name: item.id + " " + item.name,
}));

interface Demo {
  Example: ComponentType;
  source: string;
}

export function exampleCode(source: string) {
  return (
    '"use client";\n\nimport "@nyaapet/ui/styles.css";\n' + source.trimEnd()
  );
}
export function CatalogExample({
  component,
  mode,
}: {
  component: string;
  mode: ThemeProps["mode"];
}) {
  const [demo, set] = useState<Demo>();
  const [failure, failed] = useState(false);
  const [revision, reset] = useState(0);
  const [density, resize] =
    useState<NonNullable<ThemeProps["density"]>>("regular");
  const [accent, change] = useState("#007aff");
  useEffect(() => {
    const path = "./examples/" + component + ".tsx";
    let active = true;
    Promise.all([demos[path]!(), sources[path]!()])
      .then(([module, source]) => {
        if (active) set({ Example: module.default, source });
      })
      .catch(() => {
        if (active) failed(true);
      });
    return () => {
      active = false;
    };
  }, [component]);
  if (failure)
    return (
      <p role="alert">
        示例未能加载。
        <button className="quiet" onClick={() => location.reload()}>
          重新加载
        </button>
      </p>
    );
  if (!demo) return <p role="status">加载示例中…</p>;
  const { Example, source } = demo;
  return (
    <>
      <section className="example-frame">
        <div className="preview-tools">
          <h2>实时预览</h2>
          <label title="预览主题色" className="accent-control">
            <input
              aria-label="预览主题色"
              type="color"
              value={accent}
              onChange={(event) => change(event.target.value)}
            />
          </label>
          <label>
            密度{" "}
            <select
              aria-label="预览密度"
              value={density}
              onChange={(e) => resize(e.target.value as typeof density)}
            >
              <option value="compact">紧凑</option>
              <option value="regular">常规</option>
              <option value="comfortable">宽松</option>
            </select>
          </label>
          <button
            type="button"
            className="quiet"
            aria-label="重置示例"
            onClick={() => {
              change("#007aff");
              resize("regular");
              reset((r) => r + 1);
            }}
          >
            <RotateCcw size={14} />
            重置
          </button>
        </div>
        <Theme
          className="example-host"
          mode={mode}
          density={density}
          accent={accent}
        >
          <div className="example-content">
            <Example key={revision} />
          </div>
        </Theme>
      </section>
      <div className="example-title">
        <h2 className="title">示例代码</h2>
        <a href="#theme">
          主题配置 <ArrowUpRight size={14} />
        </a>
      </div>
      <Code text={exampleCode(source)} />
    </>
  );
}
