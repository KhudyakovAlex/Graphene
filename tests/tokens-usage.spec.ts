import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// var(--) в src/styles и src/components объявлен в src/tokens.
// Своя переменная того же файла (--g-marker-*, --g-slider-*) токеном не является.
// Имена --color- / --space- / --size- / --radius- / --font- так объявлять нельзя.
// @font-face в fonts.css регистрирует файл шрифта и не считается текстовым стилем.

const root = `${(import.meta as unknown as { dirname: string }).dirname}/..`;
const usageDirs = ["src/styles", "src/components"];

function rel(file: string): string {
  const norm = file.replace(/\\/g, "/");
  const at = norm.toLowerCase().indexOf("/src/");
  return at >= 0 ? norm.slice(at + 1) : norm;
}

function lineAt(text: string, index: number): number {
  return text.slice(0, index).split("\n").length;
}

function keepNewlines(block: string): string {
  return block.replace(/[^\n]/g, " ");
}

function blankComments(text: string, script: boolean): string {
  const blocks = text.replace(/\/\*[\s\S]*?\*\//g, keepNewlines).replace(/<!--[\s\S]*?-->/g, keepNewlines);
  if (!script) return blocks;
  return blocks.replace(/(^|[^:\w])\/\/[^\n]*/g, keepNewlines);
}

function blankFontFace(text: string): string {
  if (!text.includes("@font-face")) return text;
  const parts: string[] = [];
  let i = 0;
  while (i < text.length) {
    const at = text.indexOf("@font-face", i);
    if (at < 0) {
      parts.push(text.slice(i));
      break;
    }
    parts.push(text.slice(i, at));
    const open = text.indexOf("{", at);
    if (open < 0) {
      parts.push(text.slice(at));
      break;
    }
    let depth = 1;
    let j = open + 1;
    while (j < text.length && depth > 0) {
      if (text[j] === "{") depth += 1;
      else if (text[j] === "}") depth -= 1;
      j += 1;
    }
    parts.push(keepNewlines(text.slice(at, j)));
    i = j;
  }
  return parts.join("");
}

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const file = `${dir}/${name}`;
    if (/\.(css|vue|ts)$/.test(name)) out.push(file);
    else if (!name.includes(".")) out.push(...walk(file));
  }
  return out.sort();
}

function readSource(file: string): string {
  const text = readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  return blankComments(text, !file.endsWith(".css"));
}

function usageFiles(): string[] {
  return usageDirs.flatMap((dir) => walk(`${root}/${dir}`));
}

function tokenIndex(): { defined: Set<string>; dark: string[]; light: string[] } {
  const defined = new Set<string>();
  const dark = new Set<string>();
  const light = new Set<string>();
  for (const name of readdirSync(`${root}/src/tokens`)) {
    if (!name.endsWith(".css")) continue;
    const text = readSource(`${root}/src/tokens/${name}`);
    for (const block of text.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selector = (block[1] ?? "").replace(/\s+/g, "");
      const body = block[2] ?? "";
      const names = [...body.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]).filter((token): token is string => !!token);
      const isDark = selector.includes('data-theme="dark"') || selector.includes("data-theme='dark'");
      const isLight = selector.includes('data-theme="light"') || selector.includes("data-theme='light'");
      if (isDark && isLight) throw new Error(`селектор темы смешивает dark и light: ${selector}`);
      for (const token of names) {
        defined.add(token);
        if (isDark) dark.add(token);
        if (isLight) light.add(token);
      }
    }
  }
  return { defined, dark: [...dark].sort(), light: [...light].sort() };
}

function localNames(text: string): Set<string> {
  const names = new Set<string>();
  for (const match of text.matchAll(/(--[\w-]+)\s*:/g)) {
    if (match[1]) names.add(match[1]);
  }
  for (const match of text.matchAll(/["'](--[\w-]+)["']\s*:/g)) {
    if (match[1]) names.add(match[1]);
  }
  return names;
}

function isDesignToken(name: string): boolean {
  return /^--(?:color|space|size|radius|font)-/.test(name);
}

function referenced(text: string): { name: string; index: number; via: string }[] {
  const found: { name: string; index: number; via: string }[] = [];
  const patterns: { via: string; re: RegExp }[] = [
    { via: "var", re: /var\(\s*(--[\w-]+)/g },
    { via: "getPropertyValue", re: /getPropertyValue\(\s*["'](--[\w-]+)["']/g },
    { via: "fill", re: /\bfill:\s*["'](--[\w-]+)["']/g },
  ];
  for (const pattern of patterns) {
    for (const match of text.matchAll(pattern.re)) {
      if (!match[1] || match.index === undefined) continue;
      found.push({ name: match[1], index: match.index, via: pattern.via });
    }
  }
  return found;
}

describe("использование токенов", () => {
  const tokens = tokenIndex();
  const files = usageFiles();

  it("у dark и light один набор переменных", () => {
    expect(tokens.dark.length).toBeGreaterThan(0);
    expect(tokens.light).toEqual(tokens.dark);
  });

  it("каждый var(--) в стилях и компонентах объявлен в src/tokens", () => {
    expect(files.length).toBeGreaterThan(0);
    expect(tokens.defined.size).toBeGreaterThan(0);
    const missing: string[] = [];
    for (const file of files) {
      const text = readSource(file);
      const local = localNames(text);
      for (const ref of referenced(text)) {
        if (tokens.defined.has(ref.name)) continue;
        if (local.has(ref.name) && !isDesignToken(ref.name)) continue;
        missing.push(`${rel(file)}:${lineAt(text, ref.index)} ${ref.via}(${ref.name})`);
      }
    }
    expect(missing).toEqual([]);
  });

  it("вне text.css нет сырого hex и свойств font-", () => {
    const hex: string[] = [];
    const fonts: string[] = [];
    for (const file of files) {
      if (rel(file) === "src/styles/text.css") continue;
      const text = blankFontFace(readSource(file));
      for (const match of text.matchAll(/#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g)) {
        if (match.index === undefined) continue;
        const before = text.slice(Math.max(0, match.index - 4), match.index);
        if (before.endsWith("url(") || before.endsWith("&")) continue;
        hex.push(`${rel(file)}:${lineAt(text, match.index)} ${match[0]}`);
      }
      for (const match of text.matchAll(/(?:^|[^\w-])(font(?:-[a-z]+)*)\s*:\s*([^;}{]+)/gi)) {
        if (match.index === undefined || !match[1]) continue;
        const value = (match[2] ?? "").trim().toLowerCase();
        // inherit снимает шрифт браузера у нативной кнопки и не задаёт свой стиль.
        if (value === "inherit" || value === "inherit !important") continue;
        fonts.push(`${rel(file)}:${lineAt(text, match.index)} ${match[1].toLowerCase()}: ${value}`);
      }
    }
    expect(hex).toEqual([]);
    expect(fonts).toEqual([]);
  });
});
