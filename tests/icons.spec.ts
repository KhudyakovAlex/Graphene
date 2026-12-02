import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import { axe } from "vitest-axe";
import Icon from "../src/components/Icon.vue";
import { iconAliases, iconNames, resolveIcon, type IconName } from "../src/components/icons";

// Глиф без слоёв красится currentColor.
// Icon/status-* рисует слои var(--color-*), и эти переменные есть в src/tokens.
// Без доступного имени иконка декоративная. С именем — role="img" и aria-label.

const root = `${(import.meta as unknown as { dirname: string }).dirname}/..`;

const statusFill: Record<string, readonly string[]> = {
  "status-success": ["--color-bg-status", "--color-icon-success"],
  "status-warning": ["--color-bg-status-warning", "--color-icon-warning", "--color-border-warning"],
  "status-danger": ["--color-bg-status", "--color-icon-danger"],
  "status-info": ["--color-bg-status", "--color-icon-info"],
};

function colorTokens(): Set<string> {
  const found = new Set<string>();
  for (const file of readdirSync(`${root}/src/tokens`)) {
    if (!file.endsWith(".css")) continue;
    const text = readFileSync(`${root}/src/tokens/${file}`, "utf8");
    for (const match of text.matchAll(/(--color-[\w-]+)\s*:/g)) {
      if (match[1]) found.add(match[1]);
    }
  }
  return found;
}

async function expectClean(element: Element) {
  const results = await axe(element, {
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
    },
  });
  expect(results).toHaveNoViolations();
}

describe("Icon", () => {
  const tokens = colorTokens();
  const names: IconName[] = [...iconNames, ...(Object.keys(iconAliases) as IconName[])];

  it("глиф красится currentColor", () => {
    const plain = names.filter((name) => !resolveIcon(name).layers);
    expect(plain.length).toBeGreaterThan(0);
    const bad: string[] = [];
    for (const name of plain) {
      const glyph = resolveIcon(name);
      const wrapper = mount(Icon, { props: { name } });
      const path = wrapper.get("path");
      if (glyph.paint === "stroke") {
        if (path.attributes("fill") !== "none" || path.attributes("stroke") !== "currentColor") {
          bad.push(`${name} обводка`);
        }
      } else if (path.attributes("fill") !== "currentColor" || path.attributes("stroke") !== undefined) {
        bad.push(`${name} заливка`);
      }
      if (wrapper.find("[style]").exists()) bad.push(`${name} стиль`);
      wrapper.unmount();
    }
    expect(bad).toEqual([]);
  });

  it("цветные status-* берут цвет из токенов", () => {
    expect(iconNames.filter((name) => resolveIcon(name).layers).sort()).toEqual(Object.keys(statusFill).sort());
    const bad: string[] = [];
    for (const [name, fills] of Object.entries(statusFill)) {
      for (const token of fills) {
        if (!tokens.has(token)) bad.push(`${name} нет ${token}`);
      }
      const wrapper = mount(Icon, { props: { name: name as IconName } });
      const shapes = wrapper.findAll("rect, path");
      const actual = shapes.map((node) => node.attributes("style") ?? "");
      if (shapes.length !== fills.length) bad.push(`${name} слоёв ${shapes.length}`);
      fills.forEach((token, index) => {
        const style = actual[index] ?? "";
        if (!style.includes(`var(${token})`)) bad.push(`${name}[${index}] ${style || "пусто"}`);
      });
      if (wrapper.html().includes("currentColor")) bad.push(`${name} currentColor`);
      const svg = wrapper.get("svg");
      if (svg.attributes("aria-hidden") !== "true" || svg.attributes("role") !== undefined) {
        bad.push(`${name} не декоративная`);
      }
      wrapper.unmount();
    }
    expect(bad).toEqual([]);
  });

  it("декоративная иконка получает aria-hidden", async () => {
    for (const label of [undefined, "", "   "]) {
      const wrapper = mount(Icon, { props: { name: "close", label } });
      const svg = wrapper.get("svg");
      expect(svg.attributes("aria-hidden")).toBe("true");
      expect(svg.attributes("role")).toBeUndefined();
      expect(svg.attributes("aria-label")).toBeUndefined();
      await expectClean(svg.element);
      wrapper.unmount();
    }
  });

  it("иконка с именем получает role=img и aria-label", async () => {
    const wrapper = mount(Icon, { props: { name: "search", label: "  Поиск  " } });
    const svg = wrapper.get("svg");
    expect(svg.attributes("role")).toBe("img");
    expect(svg.attributes("aria-label")).toBe("Поиск");
    expect(svg.attributes("aria-hidden")).toBeUndefined();
    expect(wrapper.get("path").attributes("fill")).toBe("currentColor");
    await expectClean(svg.element);
    wrapper.unmount();
  });
});
