// Сверка src/tokens/*.css с переменными Pixso (code.WEB).
//
//   node scripts/check-tokens.mjs [путь/к/variables.json]
//
// Выгрузка по умолчанию: .pixso-temp/variables.json, её даёт
// scripts/pixso-dump-variables.js через Pixso MCP eval_script.
// Без выгрузки идут только локальные проверки.
//
// Проверки:
//   - в src/tokens/ нет переменной, которой нет в code.WEB;
//   - каждая переменная с code.WEB есть в CSS, значение совпадает по каждому режиму;
//   - режим Value -> :root, остальные -> :root[data-theme="<mode>"];
//   - темы объявляют один и тот же набор имён;
//   - каждый var(--x) в src/ определён в src/tokens/ (или локально в том же файле);
//   - нет повторных объявлений.
// Код выхода 1 при любой ошибке.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const tokensDir = join(root, "src", "tokens");
const srcDir = join(root, "src");
const dumpPath = resolve(root, process.argv[2] ?? ".pixso-temp/variables.json");

const errors = [];
const notes = [];
const fail = (msg) => errors.push(msg);
const rel = (p) => relative(root, p).replace(/\\/g, "/");
const norm = (s) => s.replace(/\s+/g, " ").trim().toLowerCase();
const normSelector = (s) => s.replace(/\s+/g, "").replace(/'/g, '"');
const lineAt = (text, index) => text.slice(0, index).split("\n").length;

// ---- CSS -------------------------------------------------------------------

/** selector -> name -> { value, file, line } */
function readTokenFiles() {
  const bySelector = new Map();
  const files = readdirSync(tokensDir).filter((f) => f.endsWith(".css")).sort();
  for (const file of files) {
    const path = join(tokensDir, file);
    // Комментарии гасятся пробелами, переводы строк остаются для номеров строк.
    const text = readFileSync(path, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
    const blockRe = /([^{}]+)\{([^{}]*)\}/g;
    let block;
    while ((block = blockRe.exec(text))) {
      const selector = normSelector(block[1]);
      if (!selector) continue;
      const bodyStart = block.index + block[1].length + 1;
      const decls = bySelector.get(selector) ?? new Map();
      bySelector.set(selector, decls);
      const declRe = /(--[\w-]+)\s*:\s*([^;]+);/g;
      let decl;
      while ((decl = declRe.exec(block[2]))) {
        const name = decl[1];
        const line = lineAt(text, bodyStart + decl.index);
        if (decls.has(name)) fail(`${rel(path)}:${line} ${name} объявлен повторно в ${selector}`);
        decls.set(name, { value: decl[2].trim().replace(/\s+/g, " "), file: rel(path), line });
      }
    }
  }
  return bySelector;
}

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      if (entry !== "assets") yield* walk(path);
    } else if (/\.(css|vue|ts)$/.test(entry)) {
      yield path;
    }
  }
}

function localChecks(actual) {
  const themes = [...actual.keys()].filter((s) => s.includes("data-theme"));
  const union = new Set(themes.flatMap((s) => [...actual.get(s).keys()]));
  for (const sel of themes) {
    for (const name of union) {
      if (!actual.get(sel).has(name)) fail(`${sel}: нет ${name}, который есть в другой теме`);
    }
  }

  const defined = new Set([...actual.values()].flatMap((m) => [...m.keys()]));
  for (const path of walk(srcDir)) {
    const text = readFileSync(path, "utf8");
    const local = new Set([...text.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
    for (const m of text.matchAll(/var\(\s*(--[\w-]+)/g)) {
      if (defined.has(m[1]) || local.has(m[1])) continue;
      fail(`${rel(path)}:${lineAt(text, m.index)} var(${m[1]}) не определён в src/tokens/`);
    }
  }
}

// ---- Pixso -----------------------------------------------------------------

const modeSelector = (mode) => {
  if (mode === "Value") return ":root";
  const m = mode.toLowerCase();
  if (m === "dark") return `:root, :root[data-theme="dark"], [data-theme="dark"]`;
  return `:root[data-theme="${m}"], [data-theme="${m}"]`;
};

function toCss(v) {
  if (!v) return null;
  if ("color" in v) return v.color;
  if ("alias" in v) return toCss(v.resolved);
  if ("literal" in v) {
    if (typeof v.literal === "number") return `${v.literal}px`;
    if (typeof v.literal === "string") return `"${v.literal}"`;
    return String(v.literal);
  }
  return null;
}

/** selector -> name -> { value, pixso } */
function expectedFromDump(dump) {
  const out = new Map();
  for (const v of dump) {
    const web = v.code?.WEB;
    if (!web) continue;
    const pixso = `${v.collection}/${v.name}`;
    if (!web.startsWith("--")) {
      fail(`Pixso ${pixso}: code.WEB "${web}" не custom property`);
      continue;
    }
    for (const [mode, val] of Object.entries(v.modes ?? {})) {
      const sel = normSelector(modeSelector(mode));
      const m = out.get(sel) ?? new Map();
      out.set(sel, m);
      const css = toCss(val);
      if (css == null) {
        fail(`Pixso ${pixso} [${mode}]: значение не переводится в CSS: ${JSON.stringify(val)}`);
        continue;
      }
      if (m.has(web)) fail(`Pixso: code.WEB ${web} назначен двум переменным (${m.get(web).pixso} и ${pixso})`);
      m.set(web, { value: css, pixso });
    }
  }
  return out;
}

function compare(actual, expected) {
  for (const sel of new Set([...actual.keys(), ...expected.keys()])) {
    const a = actual.get(sel) ?? new Map();
    const e = expected.get(sel) ?? new Map();
    for (const [name, decl] of a) {
      if (!e.has(name)) fail(`${decl.file}:${decl.line} ${name} в ${sel} нет в code.WEB`);
    }
    for (const [name, exp] of e) {
      const decl = a.get(name);
      if (!decl) {
        fail(`${sel} ${name} (${exp.pixso}) есть в code.WEB, нет в src/tokens/`);
      } else if (norm(decl.value) !== norm(exp.value)) {
        fail(`${decl.file}:${decl.line} ${name}: в CSS ${decl.value}, в Pixso ${exp.value} (${exp.pixso})`);
      }
    }
  }
}

// ---- main ------------------------------------------------------------------

const actual = readTokenFiles();
const tokenCount = [...actual.values()].reduce((n, m) => n + m.size, 0);
notes.push(`src/tokens/: ${tokenCount} объявлений в ${actual.size} блоках`);
localChecks(actual);

if (existsSync(dumpPath)) {
  const raw = JSON.parse(readFileSync(dumpPath, "utf8"));
  const dump = Array.isArray(raw) ? raw : raw.result ?? raw.variables ?? [];
  const withWeb = dump.filter((v) => v.code?.WEB).length;
  notes.push(`Pixso: ${rel(dumpPath)}, переменных ${dump.length}, с code.WEB ${withWeb}`);
  compare(actual, expectedFromDump(dump));
} else {
  notes.push(`Выгрузки ${rel(dumpPath)} нет: сверка с code.WEB пропущена. Как получить: scripts/pixso-dump-variables.js`);
}

for (const n of notes) console.log(n);
if (errors.length) {
  console.log("");
  for (const e of errors) console.log(`  ✗ ${e}`);
  console.log(`\n${errors.length} ошибок`);
  process.exit(1);
}
console.log("OK");
