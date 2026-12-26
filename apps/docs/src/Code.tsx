import { useState, useEffect } from "react";
import { Check, Copy, CodeXml } from "lucide-react";

function highlight(text: string) {
  return text
    .split(
      /("(?:[^"\\]|\\.)*"|\b(?:import|from|const|export|default|return|function)\b|\b[A-Z]\w*\b)/g,
    )
    .map((t, i) =>
      i % 2 ? (
        <span
          key={i}
          className={
            t.startsWith('"')
              ? "literal"
              : /^[A-Z]/.test(t)
                ? "component"
                : "keyword"
          }
        >
          {t}
        </span>
      ) : (
        t
      ),
    );
}

export function Code({
  text,
  language = "TSX",
}: {
  text: string;
  language?: string;
}) {
  const [status, set] = useState("复制代码");
  useEffect(() => {
    if (status === "复制代码") return;
    const timer = window.setTimeout(() => set("复制代码"), 2000);
    return () => clearTimeout(timer);
  }, [status]);
  return (
    <div className="code-frame">
      <div className="code-bar">
        <CodeXml size={17} />
        {language}
        <button
          className="quiet"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              set("已复制");
            } catch {
              set("请手动复制");
            }
          }}
        >
          {status === "已复制" ? <Check size={15} /> : <Copy size={15} />}
          <span aria-live="polite">{status}</span>
        </button>
      </div>
      <pre tabIndex={0}>
        <code>{language === "TSX" ? highlight(text) : text}</code>
      </pre>
    </div>
  );
}
