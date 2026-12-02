import { expect } from "vitest";
import { componentRules, hasPseudo, stripNot, type CssRule } from "./css-rules";

type Pseudo = ":hover" | ":active" | ":focus-visible" | ":focus-within";

const frozenTokens = [
  '[data-state="disabled"]',
  '[data-state="loading"]',
  '[data-state="read-only"]',
  "[data-disabled]",
  "[data-readonly]",
  '[aria-disabled="true"]',
  ":disabled",
];

export type FamilyPriority = {
  name: string;
  root: string;
  /** Живой контрол, не замороженная колонка витрины. */
  live?: string;
  /** Что выключает hover, pressed и focus: :not(:disabled) или aria-disabled. */
  gate?: string;
  /** Дополнительное исключение только у hover, например read-only или текущий пункт. */
  hoverAlso?: string;
  focus?: Pseudo[];
  /** Каждая ветка должна иметь свой живой hover и, если у семьи есть pressed, pressed. */
  branches?: string[];
  /** false, если у семьи нет disabled: лист дерева, строка таблицы. */
  disabled?: boolean;
  /** false, если у корня нет своей заливки указателя. Фокус, если он есть, остаётся отдельным слоем. */
  pointer?: boolean;
};

function isFrozen(selector: string): boolean {
  const plain = stripNot(selector);
  return frozenTokens.some((token) => plain.includes(token));
}

export function expectFillPriority(css: string, spec: FamilyPriority) {
  const own = componentRules(css, spec.root);
  const focusOf = spec.focus ?? [":focus-visible"];

  if (spec.pointer === false) {
    const hover = own.filter((rule) => hasPseudo(rule.selector, ":hover"));
    const pressed = own.filter((rule) => hasPseudo(rule.selector, ":active"));
    expect(hover, `${spec.name}: своей заливки hover нет`).toHaveLength(0);
    expect(pressed, `${spec.name}: своей заливки pressed нет`).toHaveLength(0);
    for (const rule of own.filter((item) => focusOf.some((pseudo) => hasPseudo(item.selector, pseudo)))) {
      expect(hasPseudo(rule.selector, ":hover"), `${spec.name} focus`).toBe(false);
      expect(hasPseudo(rule.selector, ":active"), `${spec.name} focus`).toBe(false);
    }
    return;
  }

  const liveMarker = spec.live ?? ":not([data-preview])";
  const live = own.filter((rule) => rule.selector.includes(liveMarker));
  const hover = live.filter((rule) => hasPseudo(rule.selector, ":hover"));
  const pressed = live.filter((rule) => hasPseudo(rule.selector, ":active"));
  const focus = live.filter((rule) => focusOf.some((pseudo) => hasPseudo(rule.selector, pseudo)));

  expect(hover.length, `${spec.name}: живой hover`).toBeGreaterThan(0);

  for (const rule of hover) {
    if (spec.gate) expect(rule.selector, `${spec.name} hover`).toContain(spec.gate);
    if (spec.hoverAlso) expect(rule.selector, `${spec.name} hover`).toContain(spec.hoverAlso);
    if (pressed.length > 0) expect(rule.selector, `${spec.name} hover`).toContain(":not(:active)");
  }

  for (const rule of pressed) {
    if (spec.gate) expect(rule.selector, `${spec.name} pressed`).toContain(spec.gate);
    expect(hasPseudo(rule.selector, ":hover"), `${spec.name} pressed ${rule.selector}`).toBe(false);
  }

  for (const rule of focus) {
    if (spec.gate) expect(rule.selector, `${spec.name} focus`).toContain(spec.gate);
    expect(hasPseudo(rule.selector, ":hover"), `${spec.name} focus`).toBe(false);
    expect(hasPseudo(rule.selector, ":active"), `${spec.name} focus`).toBe(false);
  }

  if (spec.branches) {
    for (const branch of spec.branches) {
      const branchRules = live.filter((rule) => rule.selector.includes(branch));
      expect(branchRules.some((rule) => hasPseudo(rule.selector, ":hover")), `${spec.name} ${branch} hover`).toBe(true);
      if (pressed.length > 0) {
        expect(branchRules.some((rule) => hasPseudo(rule.selector, ":active")), `${spec.name} ${branch} pressed`).toBe(true);
      }
    }
  }

  const frozen = own.filter((rule) => isFrozen(rule.selector));
  if (spec.disabled !== false) expect(frozen.length, `${spec.name}: disabled`).toBeGreaterThan(0);
  for (const rule of frozen) {
    for (const pseudo of [":hover", ":active", ":focus-visible", ":focus-within"] as const) {
      expect(hasPseudo(rule.selector, pseudo), `${spec.name} ${rule.selector}`).toBe(false);
    }
    if (rule.selector.includes('[data-state="loading"]')) {
      expect(rule.body, `${spec.name} loading`).not.toContain("--color-bg-disabled");
    }
  }
}

export function buttonFamilies(): string[] {
  return ["primary", "danger", "danger-ghost", "secondary", "text", "icon", "windows", "arrow"].map(
    (family) => `[data-family="${family}"]`,
  );
}

export type { CssRule };
