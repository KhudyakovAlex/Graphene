import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as kit from "../src/index";

const root = `${(import.meta as unknown as { dirname: string }).dirname}/..`;

function isVue(value: unknown): boolean {
  return !!value && typeof value === "object" && ("setup" in value || "render" in value);
}

function mentions(guide: string, name: string): boolean {
  return new RegExp(`(^|[^A-Za-z0-9])${name}([^A-Za-z0-9]|$)`).test(guide);
}

const typeExports = [
  "IconName",
  "IconId",
  "OverlayKind",
  "MonthView",
  "DayCellType",
  "DayCellPreview",
  "TableKind",
  "RowState",
  "RowTone",
  "HeaderMode",
  "HeaderState",
  "StatusType",
  "ScheduleLabel",
  "ActionId",
  "ColumnWidth",
  "TableColumn",
  "TableCell",
  "TableRow",
  "DataListEntry",
  "DataListState",
  "DataListPreview",
  "DataListStatus",
  "PropertyItem",
  "TreeGroup",
  "TreeLeaf",
  "TreeLeafState",
  "TreeExpanderState",
  "TreeFlatItem",
  "HeaderTab",
];

describe("публичный вход", () => {
  const indexSource = readFileSync(`${root}/src/index.ts`, "utf8");
  const runtimeKeys = Object.keys(kit);
  const components = runtimeKeys.filter((key) => isVue(kit[key as keyof typeof kit]));
  const values = runtimeKeys.filter((key) => !isVue(kit[key as keyof typeof kit]));

  it("экспортирует компоненты кита и не выносит LogoS", () => {
    const vueFiles = readdirSync(`${root}/src/components`)
      .filter((name) => name.endsWith(".vue"))
      .map((name) => name.slice(0, -4))
      .sort();

    expect(vueFiles).toContain("LogoS");
    expect(components).not.toContain("LogoS");
    expect([...components].sort()).toEqual(vueFiles.filter((name) => name !== "LogoS"));
    for (const name of components) {
      expect(isVue(kit[name as keyof typeof kit]), name).toBe(true);
    }
  });

  it("рядом с компонентами отдаёт только справочник иконок", () => {
    expect([...values].sort()).toEqual(["iconAliases", "iconNames", "resolveIcon"]);
    expect(kit.iconNames.length).toBeGreaterThan(0);
    expect(kit.iconNames.every((name) => typeof name === "string")).toBe(true);
    expect(typeof kit.iconAliases).toBe("object");
    expect(typeof kit.resolveIcon).toBe("function");
    expect(kit.resolveIcon(kit.iconNames[0]).w).toBeGreaterThan(0);
  });

  it("типы контракта объявлены в barrel и нигде больше наружу не торчат", () => {
    const types = [...indexSource.matchAll(/\btype\s+([A-Za-z0-9]+)/g)].map((match) => match[1]);
    expect(types).toEqual(typeExports);
    expect(runtimeKeys.some((key) => typeExports.includes(key))).toBe(false);
  });

  it("barrel читает только src/components и не тянет снимок и выгрузку", () => {
    const froms = [...indexSource.matchAll(/from "([^"]+)"/g)].map((match) => match[1]);
    expect(froms.length).toBeGreaterThan(0);
    expect(froms.every((spec) => spec.startsWith("./components/"))).toBe(true);
    expect(indexSource).not.toMatch(/OLD_VERSION|\.pixso-temp/);
  });

  it("пакет открывает точку входа, стили и иконки", () => {
    const pkg = JSON.parse(readFileSync(`${root}/package.json`, "utf8")) as {
      exports: Record<string, unknown>;
      peerDependencies: { vue: string };
    };
    expect(Object.keys(pkg.exports).sort()).toEqual([".", "./icons/*", "./styles.css"]);
    expect(JSON.stringify(pkg.exports)).not.toMatch(/src\/|OLD_VERSION|\.pixso-temp/);
    expect(pkg.peerDependencies.vue).toBeTruthy();
  });

  it("каждое публичное имя есть в usage-guide", () => {
    const guide = readFileSync(`${root}/docs/ai/usage-guide.md`, "utf8");
    const missing = components.filter((name) => !mentions(guide, name));
    expect(missing).toEqual([]);
  });
});
