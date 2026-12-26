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
    /^package\/(?:README\.md|LICENSE|package\.json|dist\/[\w.-]+\.(?:js|d\.ts|css))$/,
  );
}
const read = (path) => tar("-xOzf", archive, "package/" + path);
const pkg = JSON.parse(read("package.json"));
assert.equal(pkg.name, "@nyaapet/ui");
assert.equal(pkg.license, "MIT");
const styles = pkg.exports["./styles.css"];
assert.equal(styles.types, "./dist/styles.css.d.ts");
assert.equal(styles.default, "./dist/styles.css");
for (const path of [
  pkg.main,
  pkg.types,
  styles.types,
  styles.default,
  "LICENSE",
  "README.md",
]) {
  assert.ok(files.includes("package/" + path.replace(/^\.\//, "")), path);
}
assert.match(read("dist/index.js"), /^["']use client["']/);
for (const dep of Object.values(pkg.dependencies)) {
  assert.doesNotMatch(dep, /^(?:file|link|workspace):/);
}
console.log(pkg.name, version, files.length + " 个发布文件通过检查");
