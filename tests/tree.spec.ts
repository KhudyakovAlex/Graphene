import { afterEach, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import Button from "../src/components/Button.vue";
import Icon from "../src/components/Icon.vue";
import TreePanel, { type TreeFlatItem, type TreeGroup } from "../src/components/TreePanel.vue";

const opened: VueWrapper[] = [];

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
});

function track<T extends VueWrapper>(wrapper: T): T {
  opened.push(wrapper);
  return wrapper;
}

function cabinet(): TreeGroup[] {
  return [
    {
      id: "p2288",
      label: "P-2288",
      open: true,
      items: [
        { id: "10707", label: "10707", state: "selected" },
        { id: "shko2", label: "ЩКО-2" },
      ],
    },
    {
      id: "p2600",
      label: "P-2600",
      open: false,
      items: [{ id: "2601", label: "ШУНО-2601" }],
    },
    {
      id: "archive",
      label: "Архив",
      open: false,
      disabled: true,
      items: [{ id: "old", label: "Старый" }],
    },
    {
      id: "store",
      label: "Склад",
      open: true,
      disabled: true,
      items: [{ id: "box", label: "Ящик" }],
    },
  ];
}

function withOpen(groups: TreeGroup[], open: boolean): TreeGroup[] {
  return groups.map((group) => (group.disabled ? group : { ...group, open }));
}

function toggled(groups: TreeGroup[], id: string): TreeGroup[] {
  return groups.map((group) =>
    (group.id ?? group.label) === id && !group.disabled ? { ...group, open: !group.open } : group,
  );
}

function selected(groups: TreeGroup[], id: string): TreeGroup[] {
  return groups.map((group) => ({
    ...group,
    items: group.items.map((leaf) => ({
      ...leaf,
      state: (leaf.id ?? leaf.label) === id ? "selected" as const : undefined,
    })),
  }));
}

function mountTree(props: { groups?: TreeGroup[]; items?: TreeFlatItem[]; showControls?: boolean }) {
  return track(mount(TreePanel, { props }));
}

function row(wrapper: VueWrapper, label: string) {
  const found = wrapper.findAll(".g-tree__row").find((item) => item.text().includes(label));
  if (!found) throw new Error(label);
  return found;
}

function expander(wrapper: VueWrapper, label: string) {
  return row(wrapper, label).get("button.g-tree__expander");
}

function leaf(wrapper: VueWrapper, label: string) {
  const found = wrapper.findAll(".g-tree__row--leaf").find((item) => item.text().includes(label));
  if (!found) throw new Error(label);
  return found;
}

function leafLabels(wrapper: VueWrapper) {
  return wrapper.findAll(".g-tree__row--leaf .g-tree__label").map((item) => item.text());
}

function glyph(wrapper: VueWrapper, label: string) {
  const button = expander(wrapper, label).element;
  const icon = wrapper.findAllComponents(Icon).find((item) => button.contains(item.element));
  if (!icon) throw new Error(label);
  return icon.props("name");
}

function buttonByText(wrapper: VueWrapper, text: string) {
  const button = wrapper.findAll("button").find((item) => item.text() === text);
  if (!button) throw new Error(text);
  return button;
}

function byId(wrapper: VueWrapper, id: string | undefined) {
  if (!id) throw new Error("нет id");
  return wrapper.get(`[id="${CSS.escape(id)}"]`);
}

function expectLevels(wrapper: VueWrapper) {
  const items = wrapper.findAll("[role='treeitem']");
  expect(items.length).toBeGreaterThan(0);
  for (const item of items) {
    const level = item.attributes("aria-level");
    const isLeaf = item.classes().includes("g-tree__row--leaf");
    expect(["1", "2"]).toContain(level);
    expect(["true", "false"]).toContain(item.attributes("aria-selected"));
    if (isLeaf) {
      expect(level).toBe("2");
      expect(item.attributes("aria-expanded")).toBeUndefined();
    } else {
      expect(level).toBe("1");
      expect(["true", "false"]).toContain(item.attributes("aria-expanded"));
    }
  }
}

describe("Tree: ветка", () => {
  it("раскрывает и сворачивает ветку квадратом", async () => {
    let groups = cabinet();
    const wrapper = mountTree({ groups });

    expect(wrapper.find("[role='tree']").exists()).toBe(true);
    expect(expander(wrapper, "P-2288").attributes("aria-expanded")).toBe("true");
    expect(expander(wrapper, "P-2288").attributes("aria-level")).toBe("1");
    expect(expander(wrapper, "P-2288").attributes("aria-selected")).toBe("false");
    expect(glyph(wrapper, "P-2288")).toBe("minus");
    expect(row(wrapper, "P-2288").attributes("data-open")).toBe("true");
    expect(row(wrapper, "P-2288").find(".g-tree__stem").exists()).toBe(true);
    expect(row(wrapper, "P-2288").get(".g-tree__label").classes()).toContain("g-text-display-s");
    expect(byId(wrapper, expander(wrapper, "P-2288").attributes("aria-labelledby")).text()).toBe("P-2288");
    const owns = expander(wrapper, "P-2288").attributes("aria-owns");
    expect(byId(wrapper, owns).attributes("role")).toBe("group");
    expect(byId(wrapper, owns).findAll(".g-tree__label").map((item) => item.text())).toEqual(["10707", "ЩКО-2"]);

    expect(leaf(wrapper, "10707").attributes("aria-level")).toBe("2");
    expect(leaf(wrapper, "10707").attributes("aria-expanded")).toBeUndefined();
    expect(leaf(wrapper, "10707").attributes("aria-selected")).toBe("true");
    expect(leaf(wrapper, "10707").get(".g-tree__label").classes()).toContain("g-text-body-l");
    expect(leaf(wrapper, "ЩКО-2").attributes("aria-selected")).toBe("false");

    expect(expander(wrapper, "P-2600").attributes("aria-expanded")).toBe("false");
    expect(expander(wrapper, "P-2600").attributes("aria-level")).toBe("1");
    expect(expander(wrapper, "P-2600").attributes("aria-owns")).toBeUndefined();
    expect(glyph(wrapper, "P-2600")).toBe("add");
    expect(row(wrapper, "P-2600").attributes("data-open")).toBe("false");
    expect(row(wrapper, "P-2600").find(".g-tree__stem").exists()).toBe(false);
    expect(leafLabels(wrapper)).toEqual(["10707", "ЩКО-2", "Ящик"]);
    expectLevels(wrapper);

    await row(wrapper, "P-2600").get(".g-tree__label").trigger("click");
    expect(wrapper.emitted("toggle")).toBeUndefined();
    expect(wrapper.emitted("select")).toBeUndefined();
    expect(leafLabels(wrapper)).toEqual(["10707", "ЩКО-2", "Ящик"]);

    await expander(wrapper, "P-2600").trigger("click");
    expect(wrapper.emitted("toggle")).toEqual([["p2600"]]);
    expect(wrapper.emitted("select")).toBeUndefined();
    groups = toggled(groups, "p2600");
    await wrapper.setProps({ groups });

    expect(expander(wrapper, "P-2600").attributes("aria-expanded")).toBe("true");
    expect(glyph(wrapper, "P-2600")).toBe("minus");
    expect(row(wrapper, "P-2600").find(".g-tree__stem").exists()).toBe(true);
    expect(leaf(wrapper, "ШУНО-2601").attributes("aria-level")).toBe("2");
    expect(leaf(wrapper, "ШУНО-2601").attributes("aria-expanded")).toBeUndefined();
    expect(leaf(wrapper, "ШУНО-2601").attributes("aria-selected")).toBe("false");
    expect(leaf(wrapper, "10707").attributes("aria-selected")).toBe("true");
    expect(leafLabels(wrapper)).toEqual(["10707", "ЩКО-2", "ШУНО-2601", "Ящик"]);
    expectLevels(wrapper);

    await expander(wrapper, "P-2600").trigger("click");
    expect(wrapper.emitted("toggle")?.[1]).toEqual(["p2600"]);
    groups = toggled(groups, "p2600");
    await wrapper.setProps({ groups });

    expect(expander(wrapper, "P-2600").attributes("aria-expanded")).toBe("false");
    expect(glyph(wrapper, "P-2600")).toBe("add");
    expect(wrapper.findAll(".g-tree__row--leaf").some((item) => item.text().includes("ШУНО-2601"))).toBe(false);
    expect(leaf(wrapper, "10707").attributes("aria-selected")).toBe("true");

    await leaf(wrapper, "ЩКО-2").trigger("click");
    expect(wrapper.emitted("select")).toEqual([["shko2"]]);
    expect(wrapper.emitted("toggle")).toHaveLength(2);
    groups = selected(groups, "shko2");
    await wrapper.setProps({ groups });

    expect(leaf(wrapper, "ЩКО-2").attributes("aria-selected")).toBe("true");
    expect(leaf(wrapper, "10707").attributes("aria-selected")).toBe("false");
    expect(expander(wrapper, "P-2288").attributes("aria-expanded")).toBe("true");
    expect(leaf(wrapper, "Ящик").attributes("aria-selected")).toBe("false");

    await leaf(wrapper, "ЩКО-2").trigger("click");
    expect(wrapper.emitted("select")?.[1]).toEqual(["shko2"]);
    groups = selected(groups, "shko2");
    await wrapper.setProps({ groups });
    expect(leaf(wrapper, "ЩКО-2").attributes("aria-selected")).toBe("true");
  });

  it("disabled не раскрывается и не сворачивается", async () => {
    const closed = mountTree({
      groups: [{ id: "archive", label: "Архив", disabled: true, open: false, items: [{ id: "old", label: "Старый" }] }],
    });
    const button = closed.get("button.g-tree__expander");
    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    expect(button.attributes("tabindex")).toBe("-1");
    expect(button.attributes("aria-expanded")).toBe("false");
    expect(button.attributes("aria-level")).toBe("1");
    expect(closed.get(".g-tree__row--group").attributes("data-disabled")).toBe("");
    expect(closed.find(".g-tree__row--leaf").exists()).toBe(false);

    await button.trigger("click");
    expect(closed.emitted("toggle")).toBeUndefined();
    expect(closed.find(".g-tree__row--leaf").exists()).toBe(false);
    expect(button.attributes("aria-expanded")).toBe("false");

    const openedGroup = mountTree({
      groups: [{ id: "store", label: "Склад", disabled: true, open: true, items: [{ id: "box", label: "Ящик" }] }],
    });
    const openButton = openedGroup.get("button.g-tree__expander");
    expect(openButton.attributes("aria-expanded")).toBe("true");
    expect(openedGroup.get(".g-tree__row--leaf").text()).toContain("Ящик");
    await openButton.trigger("click");
    expect(openedGroup.emitted("toggle")).toBeUndefined();
    expect(openButton.attributes("aria-expanded")).toBe("true");
    expect(openedGroup.get(".g-tree__row--leaf").text()).toContain("Ящик");
  });

  it("без id ветка и лист зовутся подписью", async () => {
    const wrapper = mountTree({
      groups: [{ label: "Шкаф", open: false, items: [{ label: "Линия" }] }],
    });
    await wrapper.get("button.g-tree__expander").trigger("click");
    expect(wrapper.emitted("toggle")).toEqual([["Шкаф"]]);

    await wrapper.setProps({
      groups: [{ label: "Шкаф", open: true, items: [{ label: "Линия" }] }],
    });
    expect(wrapper.get(".g-tree__row--leaf").attributes("aria-level")).toBe("2");
    await wrapper.get(".g-tree__row--leaf").trigger("click");
    expect(wrapper.emitted("select")).toEqual([["Линия"]]);
    expect(wrapper.emitted("toggle")).toHaveLength(1);
  });
});

describe("Tree: все ветки", () => {
  it("«Раскрыть все» и «Свернуть все» работают при частично открытых ветках", async () => {
    const quiet = mountTree({ groups: cabinet() });
    expect(quiet.find(".g-tree__toggle").exists()).toBe(false);

    let groups = cabinet();
    const wrapper = mountTree({ groups, showControls: true });
    const commands = wrapper.findAllComponents(Button);
    expect(commands.map((item) => item.props("icon"))).toEqual(["expand", "collapse"]);
    expect(commands.map((item) => item.text())).toEqual(["Раскрыть все", "Свернуть все"]);

    const expand = buttonByText(wrapper, "Раскрыть все");
    const collapse = buttonByText(wrapper, "Свернуть все");
    expect(expand.attributes("data-family")).toBe("secondary");
    expect(expand.attributes("data-size")).toBe("s");
    expect(collapse.attributes("data-family")).toBe("secondary");
    expect(collapse.attributes("data-size")).toBe("s");
    expect((expand.element as HTMLButtonElement).disabled).toBe(false);
    expect((collapse.element as HTMLButtonElement).disabled).toBe(false);
    expect(wrapper.get("[role='tree']").text()).not.toContain("Раскрыть все");
    expect(wrapper.get("[role='tree']").text()).not.toContain("Свернуть все");
    expect(leafLabels(wrapper)).toEqual(["10707", "ЩКО-2", "Ящик"]);

    await expand.trigger("click");
    expect(wrapper.emitted("expand-all")).toEqual([[]]);
    expect(wrapper.emitted("collapse-all")).toBeUndefined();
    groups = withOpen(groups, true);
    await wrapper.setProps({ groups });

    expect(expander(wrapper, "P-2288").attributes("aria-expanded")).toBe("true");
    expect(expander(wrapper, "P-2600").attributes("aria-expanded")).toBe("true");
    expect(expander(wrapper, "Архив").attributes("aria-expanded")).toBe("false");
    expect(expander(wrapper, "Склад").attributes("aria-expanded")).toBe("true");
    expect(leafLabels(wrapper)).toEqual(["10707", "ЩКО-2", "ШУНО-2601", "Ящик"]);
    expect((expand.element as HTMLButtonElement).disabled).toBe(false);
    expect((collapse.element as HTMLButtonElement).disabled).toBe(false);
    expectLevels(wrapper);

    await collapse.trigger("click");
    expect(wrapper.emitted("collapse-all")).toEqual([[]]);
    groups = withOpen(groups, false);
    await wrapper.setProps({ groups });

    expect(expander(wrapper, "P-2288").attributes("aria-expanded")).toBe("false");
    expect(expander(wrapper, "P-2600").attributes("aria-expanded")).toBe("false");
    expect(expander(wrapper, "Архив").attributes("aria-expanded")).toBe("false");
    expect(expander(wrapper, "Склад").attributes("aria-expanded")).toBe("true");
    expect(leafLabels(wrapper)).toEqual(["Ящик"]);
    expect((expand.element as HTMLButtonElement).disabled).toBe(false);
    expect((collapse.element as HTMLButtonElement).disabled).toBe(false);

    await expander(wrapper, "P-2600").trigger("click");
    groups = toggled(groups, "p2600");
    await wrapper.setProps({ groups });
    expect(expander(wrapper, "P-2600").attributes("aria-expanded")).toBe("true");
    expect(expander(wrapper, "P-2288").attributes("aria-expanded")).toBe("false");
    expect((buttonByText(wrapper, "Раскрыть все").element as HTMLButtonElement).disabled).toBe(false);
    expect((buttonByText(wrapper, "Свернуть все").element as HTMLButtonElement).disabled).toBe(false);
    expect(leafLabels(wrapper)).toEqual(["ШУНО-2601", "Ящик"]);
  });
});

describe("Tree: плоский список", () => {
  it("рисует TreeFlatItem как есть: уровень из depth, раскрытие на квадрате", async () => {
    const list: TreeFlatItem[] = [
      { label: "P-2288", role: "group", open: true, depth: 0 },
      { label: "10707", role: "leaf", depth: 1, state: "selected" },
      { label: "ЩКО-2", role: "leaf", depth: 1 },
      { label: "P-2600", role: "group", open: false, depth: 0 },
    ];
    const wrapper = mountTree({ items: list, showControls: true });

    expect(wrapper.findAll("[role='treeitem']")).toHaveLength(4);
    expect(row(wrapper, "P-2288").attributes("aria-expanded")).toBe("true");
    expect(row(wrapper, "P-2288").attributes("aria-level")).toBe("1");
    expect(row(wrapper, "P-2288").attributes("aria-selected")).toBe("false");
    expect(glyph(wrapper, "P-2288")).toBe("minus");
    expect((row(wrapper, "P-2288").element as HTMLElement).style.paddingLeft).toBe("0px");

    expect(row(wrapper, "10707").attributes("aria-level")).toBe("2");
    expect(row(wrapper, "10707").attributes("aria-expanded")).toBeUndefined();
    expect(row(wrapper, "10707").attributes("aria-selected")).toBe("true");
    expect(row(wrapper, "10707").attributes("data-state")).toBe("selected");
    expect(row(wrapper, "10707").find("button.g-tree__expander").exists()).toBe(false);
    expect((row(wrapper, "10707").element as HTMLElement).style.paddingLeft).toBe("32px");
    expect(row(wrapper, "ЩКО-2").attributes("aria-selected")).toBe("false");
    expect(row(wrapper, "ЩКО-2").find("button.g-tree__expander").exists()).toBe(false);

    expect(row(wrapper, "P-2600").attributes("aria-expanded")).toBe("false");
    expect(row(wrapper, "P-2600").attributes("aria-level")).toBe("1");
    expect(glyph(wrapper, "P-2600")).toBe("add");
    expect(wrapper.findAll(".g-tree__label").map((item) => item.text())).toEqual(["P-2288", "10707", "ЩКО-2", "P-2600"]);
    expectLevels(wrapper);
    expect((buttonByText(wrapper, "Раскрыть все").element as HTMLButtonElement).disabled).toBe(false);
    expect((buttonByText(wrapper, "Свернуть все").element as HTMLButtonElement).disabled).toBe(false);

    await row(wrapper, "P-2600").get(".g-tree__label").trigger("click");
    expect(wrapper.emitted("toggle")).toBeUndefined();
    expect(wrapper.emitted("select")).toBeUndefined();

    await expander(wrapper, "P-2600").trigger("click");
    expect(wrapper.emitted("toggle")).toEqual([["P-2600"]]);
    expect(wrapper.emitted("select")).toBeUndefined();
    expect(row(wrapper, "P-2600").attributes("aria-expanded")).toBe("false");

    await wrapper.setProps({
      items: [
        { label: "P-2288", role: "group", open: true, depth: 0 },
        { label: "10707", role: "leaf", depth: 1, state: "selected" },
        { label: "ЩКО-2", role: "leaf", depth: 1 },
        { label: "P-2600", role: "group", open: true, depth: 0 },
        { label: "ШУНО-2601", role: "leaf", depth: 1 },
      ] satisfies TreeFlatItem[],
    });
    expect(row(wrapper, "P-2600").attributes("aria-expanded")).toBe("true");
    expect(glyph(wrapper, "P-2600")).toBe("minus");
    expect(row(wrapper, "ШУНО-2601").attributes("aria-level")).toBe("2");
    expect(row(wrapper, "ШУНО-2601").attributes("aria-expanded")).toBeUndefined();
    expect(row(wrapper, "ШУНО-2601").find("button.g-tree__expander").exists()).toBe(false);

    await row(wrapper, "ЩКО-2").trigger("click");
    expect(wrapper.emitted("select")).toEqual([["ЩКО-2"]]);
    expect(wrapper.emitted("toggle")).toHaveLength(1);

    await buttonByText(wrapper, "Раскрыть все").trigger("click");
    await buttonByText(wrapper, "Свернуть все").trigger("click");
    expect(wrapper.emitted("expand-all")).toEqual([[]]);
    expect(wrapper.emitted("collapse-all")).toEqual([[]]);
    expect(row(wrapper, "P-2288").attributes("aria-expanded")).toBe("true");
    expect(row(wrapper, "ШУНО-2601").attributes("aria-level")).toBe("2");

    await wrapper.setProps({
      items: [
        { label: "P-2288", role: "group", open: false, depth: 0 },
        { label: "P-2600", role: "group", open: false, depth: 0 },
      ] satisfies TreeFlatItem[],
    });
    expect(wrapper.findAll("[role='treeitem']")).toHaveLength(2);
    expect(row(wrapper, "P-2288").attributes("aria-expanded")).toBe("false");
    expect(glyph(wrapper, "P-2288")).toBe("add");
    expect(wrapper.find(".g-tree__row--leaf").exists()).toBe(false);

    const bare = mountTree({ items: [{ label: "Корень" }] });
    const node = bare.get("[role='treeitem']");
    expect(node.attributes("aria-expanded")).toBe("false");
    expect(node.attributes("aria-level")).toBe("1");
    expect(node.attributes("aria-selected")).toBe("false");
    expect(node.find("button.g-tree__expander").exists()).toBe(true);
    expect((node.element as HTMLElement).style.paddingLeft).toBe("0px");
  });
});
