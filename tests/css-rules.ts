import { readFileSync } from "node:fs";

export type CssRule = { selector: string; body: string };

function inlineImports(file: string, seen: Set<string>): string {
  if (seen.has(file)) return "";
  seen.add(file);
  const css = readFileSync(file, "utf8");
  const slash = Math.max(file.lastIndexOf("/"), file.lastIndexOf("\\"));
  const dir = file.slice(0, slash);
  return css.replace(/@import\s+["']([^"']+)["'];?/g, (_match, spec: string) => {
    return inlineImports(`${dir}/${spec.replace(/^\.\//, "")}`, seen);
  });
}

export function readComponentsCss(): string {
  const testsDir = (import.meta as unknown as { dirname: string }).dirname;
  return inlineImports(`${testsDir}/../src/styles/components.css`, new Set());
}

// .g-tab не должен захватывать .g-table. Корень с пробелом или [ ищется как подстрока.
export function selectorMatches(selector: string, root: string): boolean {
  if (/[\s[]/.test(root)) return selector.includes(root);
  const name = root.startsWith(".") ? root.slice(1) : root;
  return new RegExp(`(?:^|[^\\w-])${name}(?![\\w-])`).test(selector);
}

export function componentRules(css: string, root: string): CssRule[] {
  return parseRules(css)
    .flatMap((rule) => splitSelectors(rule.selector).map((selector) => ({ selector, body: rule.body })))
    .filter((rule) => selectorMatches(rule.selector, root));
}

// Разбор правил верхнего уровня. Вложенные @media / @keyframes читаются отдельно.
export function parseRules(css: string): CssRule[] {
  const rules: CssRule[] = [];
  let i = 0;
  while (i < css.length) {
    if (css.startsWith("/*", i)) {
      const end = css.indexOf("*/", i + 2);
      i = end === -1 ? css.length : end + 2;
      continue;
    }
    const open = css.indexOf("{", i);
    if (open === -1) break;
    const selector = css.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    while (j < css.length && depth > 0) {
      if (css.startsWith("/*", j)) {
        const end = css.indexOf("*/", j + 2);
        j = end === -1 ? css.length : end + 2;
        continue;
      }
      if (css[j] === "{") depth += 1;
      else if (css[j] === "}") depth -= 1;
      j += 1;
    }
    const body = css.slice(open + 1, j - 1);
    if (selector.startsWith("@")) {
      if (body.includes("{")) rules.push(...parseRules(body));
    } else if (selector) {
      rules.push({ selector, body });
    }
    i = j;
  }
  return rules;
}

// :not(:active) содержит подстроку :active. Для приоритета важен сам псевдокласс, не исключение.
export function stripNot(selector: string): string {
  let out = "";
  let i = 0;
  while (i < selector.length) {
    if (selector.startsWith(":not(", i)) {
      i += 5;
      let depth = 1;
      while (i < selector.length && depth > 0) {
        if (selector[i] === "(") depth += 1;
        else if (selector[i] === ")") depth -= 1;
        i += 1;
      }
      continue;
    }
    out += selector[i];
    i += 1;
  }
  return out;
}

export function hasPseudo(
  selector: string,
  pseudo: ":hover" | ":active" | ":focus-visible" | ":focus-within",
): boolean {
  return stripNot(selector).includes(pseudo);
}

export function splitSelectors(selector: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < selector.length; i += 1) {
    const ch = selector[i];
    if (ch === "(") depth += 1;
    else if (ch === ")") depth -= 1;
    else if (ch === "," && depth === 0) {
      parts.push(selector.slice(start, i).trim());
      start = i + 1;
    }
  }
  parts.push(selector.slice(start).trim());
  return parts.filter(Boolean);
}
