import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";

// npm run build оставляет vue внешним импортом dist/index.js.
// В dist/ нет снимка OLD_VERSION и выгрузки .pixso-temp.
// Каждый путь из exports есть на диске.
// dist и examples/dist — разные деревья.

const root = resolve(`${(import.meta as unknown as { dirname: string }).dirname}/..`);
const libDir = resolve(root, "dist");
const showcaseDir = resolve(root, "examples/dist");
const forbidden = ["OLD_VERSION", ".pixso-temp"];

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = resolve(dir, name);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function posix(from: string, to: string): string {
  return relative(from, to).replace(/\\/g, "/");
}

function canonical(dir: string): string {
  return existsSync(dir) ? realpathSync(dir) : resolve(dir);
}

function isWithin(parent: string, child: string): boolean {
  const rel = relative(parent, child);
  return rel === "" || (!isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${sep}`));
}

function textFile(file: string): boolean {
  return [".js", ".css", ".map", ".d.ts", ".svg", ".txt", ".json"].some((ext) => file.endsWith(ext));
}

function collectTargets(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectTargets(item, out);
    return;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectTargets(item, out);
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function globHits(target: string): string[] {
  const pattern = target.replace(/^\.\//, "");
  const star = pattern.indexOf("*");
  const prefix = pattern.slice(0, star);
  const slash = prefix.lastIndexOf("/");
  const base = resolve(root, slash >= 0 ? prefix.slice(0, slash) : ".");
  if (!existsSync(base) || !statSync(base).isDirectory()) return [];
  const regex = new RegExp(`^${pattern.split("*").map(escapeRegExp).join("[^/]*")}$`);
  return walk(base)
    .map((file) => posix(root, file))
    .filter((file) => regex.test(file));
}

function bundledVue(spec: string): boolean {
  const norm = spec.replace(/\\/g, "/");
  if (norm === "vue") return false;
  return (
    norm.startsWith("vue/") ||
    norm.startsWith("@vue/") ||
    norm.includes("/node_modules/vue/") ||
    norm.includes("/node_modules/@vue/")
  );
}

describe("сборка пакета", () => {
  beforeAll(() => {
    execSync("npm run build", {
      cwd: root,
      encoding: "utf8",
      stdio: "pipe",
    });
  }, 180000);

  it("dist/index.js импортирует vue и не содержит его", () => {
    const code = readFileSync(resolve(libDir, "index.js"), "utf8");
    const specifiers = [...code.matchAll(/from\s*["']([^"']+)["']/g)].map((match) => match[1]);
    expect(specifiers).toContain("vue");
    expect(specifiers.filter(bundledVue)).toEqual([]);
    expect(code).not.toMatch(/node_modules[\\/](?:vue|@vue)[\\/]/);
    expect(code).not.toMatch(/@vue\/runtime-|vue\.runtime\.esm/);

    const mapFile = resolve(libDir, "index.js.map");
    if (!existsSync(mapFile)) return;
    const map = JSON.parse(readFileSync(mapFile, "utf8")) as { sources?: string[] };
    const sources = (map.sources ?? []).filter((source) => bundledVue(source));
    expect(sources).toEqual([]);
  });

  it("в dist нет OLD_VERSION и .pixso-temp", () => {
    const hits: string[] = [];
    for (const file of walk(libDir)) {
      const rel = posix(libDir, file);
      if (forbidden.some((token) => rel.includes(token))) hits.push(rel);
      if (!textFile(rel)) continue;
      const found = forbidden.filter((token) => readFileSync(file, "utf8").includes(token));
      if (found.length > 0) hits.push(`${rel}: ${found.join(", ")}`);
    }
    expect(hits).toEqual([]);
  });

  it("все пути из exports существуют", () => {
    const pkg = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as { exports?: unknown };
    const targets: string[] = [];
    collectTargets(pkg.exports, targets);
    expect(targets.length).toBeGreaterThan(0);
    const missing = targets.filter((target) => {
      if (target.includes("*")) return globHits(target).length === 0;
      const file = resolve(root, target);
      return !existsSync(file) || !statSync(file).isFile();
    });
    expect(missing).toEqual([]);
  });

  it("dist не пересекается с examples/dist", () => {
    const lib = canonical(libDir);
    const showcase = canonical(showcaseDir);
    expect(isWithin(lib, showcase)).toBe(false);
    expect(isWithin(showcase, lib)).toBe(false);
    const libFiles = new Set(walk(lib).map((file) => posix(lib, file).toLowerCase()));
    const overlap = existsSync(showcaseDir)
      ? walk(showcase)
          .map((file) => posix(showcase, file).toLowerCase())
          .filter((file) => libFiles.has(file))
      : [];
    expect(overlap).toEqual([]);
  });
});
