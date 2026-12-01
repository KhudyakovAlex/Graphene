import { describe, expect, it } from "vitest";
import { hasPseudo, parseRules, readComponentsCss, splitSelectors, type CssRule } from "./css-rules";

const css = readComponentsCss();

function atBlock(source: string, prelude: string): string {
  const marker = `@media (${prelude})`;
  const at = source.indexOf(marker);
  if (at < 0) throw new Error(`Нет ${marker}`);
  const open = source.indexOf("{", at);
  let depth = 1;
  let i = open + 1;
  while (i < source.length && depth > 0) {
    if (source.startsWith("/*", i)) {
      const end = source.indexOf("*/", i + 2);
      i = end === -1 ? source.length : end + 2;
      continue;
    }
    if (source[i] === "{") depth += 1;
    else if (source[i] === "}") depth -= 1;
    i += 1;
  }
  return source.slice(open + 1, i - 1);
}

function withoutAt(source: string, prefixes: string[]): string {
  let out = "";
  let i = 0;
  while (i < source.length) {
    if (source.startsWith("/*", i)) {
      const end = source.indexOf("*/", i + 2);
      const next = end === -1 ? source.length : end + 2;
      out += source.slice(i, next);
      i = next;
      continue;
    }
    if (source[i] === "@") {
      const open = source.indexOf("{", i);
      const prelude = source.slice(i, open).trim();
      const drop = prefixes.some((prefix) => prelude.startsWith(prefix));
      let depth = 1;
      let j = open + 1;
      while (j < source.length && depth > 0) {
        if (source.startsWith("/*", j)) {
          const end = source.indexOf("*/", j + 2);
          j = end === -1 ? source.length : end + 2;
          continue;
        }
        if (source[j] === "{") depth += 1;
        else if (source[j] === "}") depth -= 1;
        j += 1;
      }
      if (!drop) out += source.slice(i, j);
      i = j;
      continue;
    }
    out += source[i];
    i += 1;
  }
  return out;
}

function cleanSelector(selector: string): string {
  return selector.replace(/\/\*[\s\S]*?\*\//g, "").trim();
}

function partsOf(selector: string): string[] {
  return splitSelectors(cleanSelector(selector));
}

function declares(rules: CssRule[], selector: string, property: string, value: string) {
  const hit = rules.some((rule) => partsOf(rule.selector).includes(selector) && rule.body.includes(`${property}: ${value}`));
  expect(hit, `${selector} { ${property}: ${value} }`).toBe(true);
}

const forced = atBlock(css, "forced-colors: active");
const forcedRules = parseRules(forced);
const reducedBodies = css
  .split("@media (prefers-reduced-motion: reduce)")
  .slice(1)
  .map((part) => {
    const open = part.indexOf("{");
    let depth = 1;
    let i = open + 1;
    while (i < part.length && depth > 0) {
      if (part[i] === "{") depth += 1;
      else if (part[i] === "}") depth -= 1;
      i += 1;
    }
    return part.slice(open + 1, i - 1);
  });
const reducedRules = reducedBodies.flatMap((body) => parseRules(body));

describe("forced-colors", () => {
  it("берёт только системные цвета и уже существующий размер фокуса", () => {
    expect(forced).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(forced).not.toMatch(/rgba?\(/);
    expect(forced).not.toMatch(/--color-/);
    expect(forced).not.toMatch(/forced-color-adjust/);
    expect(forced).not.toMatch(/!important/);
    for (const keyword of ["ButtonText", "ButtonFace", "GrayText", "LinkText", "Highlight", "HighlightText", "Canvas", "CanvasText", "SelectedItem", "Field"]) {
      expect(forced, keyword).toContain(keyword);
    }
  });

  it("возвращает границу там, где её рисовала тень", () => {
    declares(forcedRules, ".g-button", "border", "1px solid ButtonText");
    declares(forcedRules, ".g-check__box", "border", "1px solid ButtonText");
    declares(forcedRules, ".g-radio::before", "border", "1px solid ButtonText");
    declares(forcedRules, ".g-field__box", "border-bottom", "1px solid ButtonText");
    declares(forcedRules, ".g-panel", "border", "1px solid CanvasText");
    declares(forcedRules, ".g-slider__thumb", "background-color", "ButtonText");
    declares(forcedRules, ".g-divider", "background-color", "CanvasText");
  });

  it("отличает ссылку, выбранное, недоступное и фокус без тени", () => {
    declares(forcedRules, '.g-link:not([aria-disabled="true"])', "color", "LinkText");
    declares(forcedRules, '.g-tab[data-selected="true"]', "background-color", "Highlight");
    declares(forcedRules, '.g-tab[data-selected="true"]', "color", "HighlightText");
    declares(forcedRules, '.g-table tbody tr[data-state="selected"] td', "background-color", "Highlight");
    declares(forcedRules, ".g-radio__dot", "background-color", "ButtonText");
    declares(forcedRules, ".g-toggle__knob", "background-color", "ButtonText");
    declares(forcedRules, '.g-toggle[data-on="true"]', "background-color", "Highlight");
    declares(forcedRules, ".g-check:not([data-preview]):not([data-state=\"disabled\"]):not([data-state=\"loading\"]):not([data-state=\"read-only\"]):focus-visible:not(:disabled)", "outline", "var(--size-focus) solid Highlight");
    declares(forcedRules, ".g-radio:not([data-preview]):not([data-state=\"disabled\"]):not([data-state=\"loading\"]):not([data-state=\"read-only\"]):focus-visible:not(:disabled)", "outline", "var(--size-focus) solid Highlight");
    declares(forcedRules, ".g-tree__row--leaf:focus-visible .g-tree__body", "outline", "var(--size-focus) solid Highlight");
    const disabledButton = forcedRules.some((rule) => (
      rule.selector.includes(".g-button")
      && rule.selector.includes(":disabled")
      && rule.body.includes("color: GrayText")
    ));
    expect(disabledButton).toBe(true);
    declares(forcedRules, ".g-day[data-type=\"range\"]:not([aria-selected=\"true\"])", "background-color", "SelectedItem");
  });

  it("не красит disabled и read-only от hover, pressed и focus", () => {
    const frozen = ["[data-state=\"disabled\"]", "[data-state=\"read-only\"]", "[data-disabled]", "[data-readonly]", "[aria-disabled=\"true\"]", ":disabled"];
    for (const rule of forcedRules) {
      const plain = rule.selector.replace(/:not\([^)]*\)/g, "");
      if (!frozen.some((token) => plain.includes(token))) continue;
      for (const pseudo of [":hover", ":active", ":focus-visible", ":focus-within"] as const) {
        expect(hasPseudo(rule.selector, pseudo), rule.selector).toBe(false);
      }
    }
  });
});

describe("prefers-reduced-motion", () => {
  it("останавливает спиннер и оставляет его видимой дугой", () => {
    declares(reducedRules, ".g-icon--spin", "animation", "none");
    declares(reducedRules, ".g-icon--spin path", "animation", "none");
    declares(reducedRules, ".g-icon--spin path", "stroke-dasharray", "none");
  });

  it("гасит animation и transition у классов кита", () => {
    declares(reducedRules, '[class^="g-"]', "animation", "none");
    declares(reducedRules, '[class^="g-"]', "transition", "none");
    declares(reducedRules, '[class^="g-"]', "scroll-behavior", "auto");
  });

  it("каждая animation и transition снаружи media имеет пару внутри", () => {
    const outside = parseRules(withoutAt(css, ["@media (prefers-reduced-motion", "@keyframes"]));
    for (const property of ["animation", "transition"] as const) {
      for (const rule of outside) {
        if (!rule.body.includes(`${property}:`)) continue;
        for (const selector of partsOf(rule.selector)) {
          if (!selector) continue;
          const covered = reducedRules.some((reduced) => (
            partsOf(reduced.selector).includes(selector) && reduced.body.includes(`${property}: none`)
          ));
          expect(covered, `${selector} ${property}`).toBe(true);
        }
      }
    }
  });
});
