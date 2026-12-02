import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Перечень g-text-* в README и селекторы в src/styles/text.css — один набор.
// Текст шаблона несёт такой класс на своём элементе или на предке в этом шаблоне.
// Компонент, который кладёт свой слот внутрь класса, закрывает текст этого слота.
// --g-text-paragraph-spacing внутри стиля — переменная, не класс.
// aria-label и placeholder — атрибуты контрола, не текстовый узел шаблона.

const root = `${(import.meta as unknown as { dirname: string }).dirname}/..`;

type Frame = {
  name: string;
  carries: boolean;
  component: boolean;
  namedSlot: boolean;
};

type TextSite = {
  line: number;
  snippet: string;
  frames: Frame[];
};

type ComponentFile = {
  name: string;
  rel: string;
  slotStyled: boolean;
  texts: TextSite[];
  errors: string[];
};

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

function blankComments(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, keepNewlines)
    .replace(/(^|[^:\w])\/\/[^\n]*/g, keepNewlines);
}

function read(file: string): string {
  return readFileSync(file, "utf8").replace(/^\uFEFF/, "");
}

function vueFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const file = `${dir}/${name}`;
    if (name.endsWith(".vue")) out.push(file);
    else if (!name.includes(".")) out.push(...vueFiles(file));
  }
  return out.sort();
}

function readmeClasses(readme: string): Set<string> {
  const found = new Set<string>();
  const re = /\.g-text-([a-z]+)(?:-\{([a-z0-9,]+)\}|-([a-z0-9]+))/g;
  for (const match of readme.matchAll(re)) {
    const family = match[1];
    if (!family) continue;
    if (match[2]) {
      for (const size of match[2].split(",")) {
        if (size) found.add(`g-text-${family}-${size}`);
      }
    } else if (match[3]) {
      found.add(`g-text-${family}-${match[3]}`);
    }
  }
  return found;
}

function definedClasses(css: string): Set<string> {
  const found = new Set<string>();
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, keepNewlines);
  const re = /(?:^|[^\w-])\.(g-text-[a-z]+(?:-[a-z]+)+)(?![\w-])/g;
  for (const match of clean.matchAll(re)) {
    if (match[1]) found.add(match[1]);
  }
  return found;
}

function scriptOf(source: string): string {
  const open = /<script\b[^>]*>/.exec(source);
  if (!open || open.index === undefined) return "";
  const start = open.index + open[0].length;
  const end = source.indexOf("</script>", start);
  return end < 0 ? "" : source.slice(start, end);
}

function initializer(script: string, start: number): string {
  let i = start;
  let depth = 0;
  let quote: string | null = null;
  while (i < script.length) {
    const ch = script[i] ?? "";
    if (quote) {
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === "(" || ch === "{" || ch === "[") depth += 1;
    else if (ch === ")" || ch === "}" || ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === ";" && depth === 0) break;
    i += 1;
  }
  return script.slice(start, i);
}

function bindings(script: string): Map<string, string> {
  const map = new Map<string, string>();
  const re = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::\s*[^=;]+)?=/g;
  for (const match of script.matchAll(re)) {
    const name = match[1];
    if (!name || match.index === undefined) continue;
    map.set(name, initializer(script, match.index + match[0].length));
  }
  return map;
}

function identifiers(expr: string): string[] {
  const names: string[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i] ?? "";
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch;
      i += 1;
      while (i < expr.length && expr[i] !== quote) {
        if (expr[i] === "\\") i += 1;
        i += 1;
      }
      i += 1;
      continue;
    }
    if (/[A-Za-z_$]/.test(ch)) {
      const start = i;
      i += 1;
      while (i < expr.length && /[\w$]/.test(expr[i] ?? "")) i += 1;
      names.push(expr.slice(start, i));
      continue;
    }
    i += 1;
  }
  return names;
}

function mentions(expr: string, classes: Set<string>, bound: Map<string, string>, seen = new Set<string>()): boolean {
  for (const name of classes) {
    if (new RegExp(`(?:^|[^\\w-])${name}(?![\\w-])`).test(expr)) return true;
  }
  for (const name of classes) {
    const family = name.split("-")[2];
    if (family && expr.includes(`g-text-${family}-\${`)) return true;
  }
  for (const id of identifiers(expr)) {
    if (seen.has(id)) continue;
    const body = bound.get(id);
    if (body === undefined) continue;
    seen.add(id);
    if (mentions(body, classes, bound, seen)) return true;
  }
  return false;
}

type Attr = { name: string; value: string };

function attributes(tag: string): Attr[] {
  const attrs: Attr[] = [];
  let i = tag.startsWith("</") ? 2 : 1;
  while (i < tag.length && /[\w:.-]/.test(tag[i] ?? "")) i += 1;
  while (i < tag.length) {
    while (i < tag.length && /[\s/]/.test(tag[i] ?? "")) i += 1;
    if (i >= tag.length || tag[i] === ">") break;
    const nameStart = i;
    while (i < tag.length && /[^\s=/>]/.test(tag[i] ?? "")) i += 1;
    const name = tag.slice(nameStart, i);
    while (i < tag.length && /\s/.test(tag[i] ?? "")) i += 1;
    if (tag[i] !== "=") {
      attrs.push({ name, value: "" });
      continue;
    }
    i += 1;
    while (i < tag.length && /\s/.test(tag[i] ?? "")) i += 1;
    const quote = tag[i];
    if (quote === '"' || quote === "'") {
      const end = tag.indexOf(quote, i + 1);
      attrs.push({ name, value: end < 0 ? tag.slice(i + 1) : tag.slice(i + 1, end) });
      i = end < 0 ? tag.length : end + 1;
      continue;
    }
    const valueStart = i;
    while (i < tag.length && !/[\s>]/.test(tag[i] ?? "")) i += 1;
    attrs.push({ name, value: tag.slice(valueStart, i) });
  }
  return attrs;
}

function carriesClass(attrs: Attr[], classes: Set<string>, bound: Map<string, string>): boolean {
  for (const attr of attrs) {
    const isClass = attr.name === "class" || attr.name === ":class" || attr.name === "v-bind:class";
    if (isClass && mentions(attr.value, classes, bound)) return true;
  }
  return false;
}

function isNamedSlot(attrs: Attr[]): boolean {
  for (const attr of attrs) {
    if (attr.name.startsWith("#") && attr.name !== "#default") return true;
    if (attr.name.startsWith("v-slot:") && attr.name !== "v-slot:default") return true;
  }
  return false;
}

function slotName(attrs: Attr[]): string | null {
  for (const attr of attrs) {
    if (attr.name === "name") return attr.value;
  }
  return null;
}

function isText(chunk: string): boolean {
  for (const match of chunk.matchAll(/\{\{([\s\S]*?)\}\}/g)) {
    if ((match[1] ?? "").trim()) return true;
  }
  return chunk.replace(/\{\{[\s\S]*?\}\}/g, "").trim().length > 0;
}

function snippet(chunk: string): string {
  return chunk.replace(/\s+/g, " ").trim().slice(0, 80);
}

function readTag(template: string, start: number): { tag: string; end: number } | null {
  let quote: string | null = null;
  let i = start + 1;
  while (i < template.length) {
    const ch = template[i] ?? "";
    if (quote) {
      if (ch === "\\") {
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === ">") return { tag: template.slice(start, i + 1), end: i + 1 };
    i += 1;
  }
  return null;
}

const voidTags = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr",
]);

function tagName(tag: string): string {
  return /^<\/?([A-Za-z][\w.-]*)/.exec(tag)?.[1] ?? "";
}

function analyze(source: string, fileRel: string, classes: Set<string>): ComponentFile {
  const name = fileRel.slice(fileRel.lastIndexOf("/") + 1).replace(/\.vue$/, "");
  const bound = bindings(blankComments(scriptOf(source)));
  const scriptEnd = source.lastIndexOf("</script>");
  const from = scriptEnd >= 0 ? scriptEnd + "</script>".length : 0;
  const templateAt = source.indexOf("<template", from);
  const texts: TextSite[] = [];
  const errors: string[] = [];
  let styledSlots = 0;
  let plainSlots = 0;
  if (templateAt < 0) {
    return { name, rel: fileRel, slotStyled: false, texts, errors };
  }

  const template = source.slice(templateAt);
  const stack: Frame[] = [];
  let i = 0;
  while (i < template.length) {
    if (template.startsWith("<!--", i)) {
      const end = template.indexOf("-->", i + 4);
      if (end < 0) {
        errors.push(`${fileRel}:${lineAt(source, templateAt + i)} комментарий не закрыт`);
        break;
      }
      i = end + 3;
      continue;
    }
    if (template[i] !== "<") {
      const end = template.indexOf("<", i);
      const stop = end < 0 ? template.length : end;
      const chunk = template.slice(i, stop);
      if (stack.length > 0 && isText(chunk)) {
        const local = chunk.search(/\S/);
        texts.push({
          line: lineAt(source, templateAt + i + (local < 0 ? 0 : local)),
          snippet: snippet(chunk),
          frames: stack.map((frame) => ({ ...frame })),
        });
      }
      i = stop;
      continue;
    }
    const parsed = readTag(template, i);
    if (!parsed) {
      errors.push(`${fileRel}:${lineAt(source, templateAt + i)} тег не закрыт`);
      break;
    }
    const nameOfTag = tagName(parsed.tag);
    if (parsed.tag.startsWith("</")) {
      const top = stack.pop();
      if (!top || top.name !== nameOfTag) {
        errors.push(`${fileRel}:${lineAt(source, templateAt + i)} закрыт ${nameOfTag || "тег"}, открыт ${top?.name ?? "—"}`);
      }
      i = parsed.end;
      if (stack.length === 0) break;
      continue;
    }
    const attrs = attributes(parsed.tag);
    const frame: Frame = {
      name: nameOfTag,
      carries: carriesClass(attrs, classes, bound),
      component: /^[A-Z]/.test(nameOfTag),
      namedSlot: nameOfTag === "template" && isNamedSlot(attrs),
    };
    const selfClosing = /\/\s*>$/.test(parsed.tag) || voidTags.has(nameOfTag);
    if (nameOfTag === "slot") {
      const named = slotName(attrs);
      if (!named || named === "default") {
        if (stack.some((item) => item.carries)) styledSlots += 1;
        else plainSlots += 1;
      }
    }
    if (!selfClosing) stack.push(frame);
    i = parsed.end;
  }
  if (stack.length > 0) {
    errors.push(`${fileRel} не закрыт ${stack.map((frame) => frame.name).join(" > ")}`);
  }
  return { name, rel: fileRel, slotStyled: styledSlots > 0 && plainSlots === 0, texts, errors };
}

function covered(frames: Frame[], slotStyled: Map<string, boolean>): boolean {
  let skipHosts = 0;
  for (let i = frames.length - 1; i >= 0; i -= 1) {
    const frame = frames[i];
    if (!frame) continue;
    if (frame.carries) return true;
    if (frame.namedSlot) {
      skipHosts += 1;
      continue;
    }
    if (!frame.component) continue;
    if (skipHosts > 0) {
      skipHosts -= 1;
      continue;
    }
    if (slotStyled.get(frame.name)) return true;
  }
  return false;
}

describe("текстовые стили", () => {
  const classes = readmeClasses(read(`${root}/README.md`));
  const defined = definedClasses(read(`${root}/src/styles/text.css`));
  const files = vueFiles(`${root}/src/components`).map((file) => analyze(read(file), rel(file), classes));
  const slotStyled = new Map(files.map((file) => [file.name, file.slotStyled]));

  it("каждый класс g-text-* из README объявлен в text.css", () => {
    expect(classes.size).toBeGreaterThan(0);
    expect([...defined].sort()).toEqual([...classes].sort());
  });

  it("у каждого компонента с текстом есть класс g-text-*", () => {
    expect(files.length).toBeGreaterThan(0);
    expect(files.some((file) => file.texts.length > 0)).toBe(true);
    const missing: string[] = [];
    for (const file of files) {
      missing.push(...file.errors);
      for (const text of file.texts) {
        if (covered(text.frames, slotStyled)) continue;
        missing.push(`${file.rel}:${text.line} ${text.snippet}`);
      }
    }
    expect(missing).toEqual([]);
  });
});
