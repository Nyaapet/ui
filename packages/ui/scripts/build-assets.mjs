import { rollup } from "rollup";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, isAbsolute, relative, resolve } from "node:path";

// Node 入口按每个依赖的 __esModule 标志解析 CommonJS 的默认导出。
// 浏览器保留 tsc 输出的独立 ESM 文件，方便使用方按需打包。
const bundle = await rollup({
  input: "dist/index.js",
  external: (id) => !isAbsolute(id) && !id.startsWith("."),
  onwarn(warning, report) {
    if (
      warning.code === "MODULE_LEVEL_DIRECTIVE" &&
      warning.message.includes("use client")
    )
      return;
    report(warning);
  },
});
await bundle.write({
  file: "dist/index.cjs",
  format: "cjs",
  exports: "named",
  interop: "auto",
  banner: '"use client";',
});
await bundle.close();
const parts = (await readdir("src/styles"))
  .filter((file) => file.endsWith(".css"))
  .sort();
const css = await Promise.all(
  ["src/styles.css", ...parts.map((name) => "src/styles/" + name)].map((path) =>
    readFile(path, "utf8"),
  ),
);
const [base, ...extra] = css;
await writeFile(
  "dist/styles.css",
  base + "\n@layer nyaapet {\n" + extra.join("\n") + "\n}\n",
);
await writeFile("dist/styles.css.d.ts", "export {};\n");

async function copyComponentStyles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const source = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      await copyComponentStyles(source);
      continue;
    }
    if (!entry.name.endsWith(".css") || source === resolve("src/styles.css"))
      continue;
    const target = resolve("dist", relative("src", source));
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, await readFile(source));
  }
}

await copyComponentStyles(resolve("src"));
