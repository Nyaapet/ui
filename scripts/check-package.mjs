import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const { version } = JSON.parse(
  readFileSync("packages/ui/package.json", "utf8"),
);
const archive = "artifacts/nyaapet-ui-" + version + ".tgz";
const tar = (...args) => execFileSync("tar", args, { encoding: "utf8" });
const files = tar("-tzf", archive).trim().split("\n");
for (const file of files) {
  assert.match(
    file,
    /^package\/(?:README\.md|LICENSE|NOTICE|package\.json|dist\/(?:[\w-]+\/)*[\w.-]+\.(?:cjs|js|d\.ts|css))$/,
  );
}
const read = (path) => tar("-xOzf", archive, "package/" + path);
const pkg = JSON.parse(read("package.json"));
assert.equal(pkg.name, "@nyaapet/ui");
assert.equal(pkg.license, "MIT");
assert.equal(pkg.exports["."].node, pkg.main);
assert.equal(pkg.exports["."].browser, pkg.module);
assert.equal(pkg.exports["."].types, pkg.types);
const css = read("dist/styles.css");
assert.match(css, /\.ny-ui-table\b/);
assert.doesNotMatch(css, /(?:\.ui-|--ui-|@import\s)/);

const styles = pkg.exports["./styles.css"];
assert.equal(styles.types, "./dist/styles.css.d.ts");
assert.equal(styles.default, "./dist/styles.css");
for (const path of [
  pkg.main,
  pkg.module,
  pkg.types,
  styles.types,
  styles.default,
  "LICENSE",
  "NOTICE",
  "README.md",
]) {
  assert.ok(files.includes("package/" + path.replace(/^\.\//, "")), path);
}
assert.match(read("dist/index.cjs"), /^["']use client["']/);
assert.match(read("dist/index.js"), /^["']use client["']/);
for (const dep of Object.values(pkg.dependencies)) {
  assert.doesNotMatch(dep, /^(?:file|link|workspace):/);
}
console.log(pkg.name, version, files.length + " 个发布文件通过检查");
