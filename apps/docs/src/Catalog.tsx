import { useState, useEffect, type ComponentType } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
import { Button, Select, Theme, type ThemeProps } from "@nyaapet/ui";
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
        <Button
          type="button"
          variant="ghost"
          className="quiet"
          onClick={() => location.reload()}
        >
          重新加载
        </Button>
      </p>
    );
  if (!demo) return <p role="status">加载示例中…</p>;
  const { Example, source } = demo;
  return (
    <>
      <Theme
        className="example-theme"
        mode={mode}
        density={density}
        accent={accent}
      >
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
              <Select
                aria-label="预览密度"
                value={density}
                options={[
                  { value: "compact", label: "紧凑" },
                  { value: "regular", label: "常规" },
                  { value: "comfortable", label: "宽松" },
                ]}
                onChange={(value) => resize(value as typeof density)}
              />
            </label>
            <Button
              type="button"
              variant="ghost"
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
            </Button>
          </div>
          <div className="example-host">
            <div className="example-content">
              <Example key={revision} />
            </div>
          </div>
        </section>
      </Theme>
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
