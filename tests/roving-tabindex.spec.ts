import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { defineComponent, nextTick } from "vue";
import { axe } from "vitest-axe";
import DataList from "../src/components/DataList.vue";
import DataListItem from "../src/components/DataListItem.vue";
import Field from "../src/components/Field.vue";
import MenuListItem from "../src/components/MenuListItem.vue";
import Month from "../src/components/Month.vue";
import SelectMenu from "../src/components/SelectMenu.vue";
import TreePanel from "../src/components/TreePanel.vue";

const opened: VueWrapper[] = [];
const hosts: HTMLElement[] = [];

function track<T extends VueWrapper>(wrapper: T): T {
  opened.push(wrapper);
  return wrapper;
}

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
  while (hosts.length) hosts.pop()?.remove();
  document.body.innerHTML = "";
});

function tabbable(root: ParentNode, selector: string): Element[] {
  return [...root.querySelectorAll(selector)].filter((node) => node.getAttribute("tabindex") === "0");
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

describe("listbox", () => {
  it("оставляет в Tab только выбранный пункт и ходит стрелками мимо disabled", async () => {
    const wrapper = track(
      mount(SelectMenu, {
        props: {
          label: "Город",
          items: [
            { label: "Один" },
            { label: "Два", state: "active" },
            { label: "Три", state: "disabled" },
            { label: "Четыре" },
          ],
        },
        attachTo: document.body,
      }),
    );
    const options = wrapper.findAll("[role='option']");
    expect(wrapper.attributes("role")).toBe("listbox");
    expect(options.map((option) => option.attributes("tabindex"))).toEqual(["-1", "0", "-1", "-1"]);

    await options[1].trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(options[3].element);
    expect(options[3].attributes("tabindex")).toBe("0");
    expect(options[1].attributes("tabindex")).toBe("-1");

    await options[3].trigger("keydown", { key: "ArrowDown" });
    expect(options[3].attributes("tabindex")).toBe("0");

    await options[3].trigger("keydown", { key: "Home" });
    expect(document.activeElement).toBe(options[0].element);

    await options[0].trigger("keydown", { key: "End" });
    expect(document.activeElement).toBe(options[3].element);

    await options[2].trigger("click");
    expect(wrapper.emitted("select")).toBeUndefined();
    await options[0].trigger("click");
    expect(wrapper.emitted("select")?.[0]).toEqual(["Один"]);
    await expectClean(wrapper.element);
  });

  it("в списке данных стрелки не заходят на disabled, одиночный пункт остаётся в Tab", async () => {
    const list = track(
      mount(DataList, {
        props: {
          title: "Шкафы",
          items: [
            { id: "a", title: "Альфа" },
            { id: "b", title: "Бета", state: "selected" },
            { id: "c", title: "Гамма", state: "disabled" },
          ],
        },
        attachTo: document.body,
      }),
    );
    const options = list.findAll("[role='option']");
    expect(list.get("[role='listbox']").attributes("aria-label")).toBe("Шкафы");
    expect(options.map((option) => option.attributes("tabindex"))).toEqual(["-1", "0", "-1"]);
    expect(options[2].attributes("aria-disabled")).toBe("true");

    await options[1].trigger("keydown", { key: "ArrowUp" });
    expect(document.activeElement).toBe(options[0].element);
    await options[0].trigger("keydown", { key: "Enter" });
    expect(list.emitted("select")?.[0]).toEqual(["a"]);

    const alone = track(mount(DataListItem, { props: { title: "Строка" } }));
    expect(alone.get("[role='option']").attributes("tabindex")).toBe("0");
    const disabled = track(mount(DataListItem, { props: { title: "Строка", state: "disabled" } }));
    expect(disabled.get("[role='option']").attributes("tabindex")).toBe("-1");
    await expectClean(list.get("[role='listbox']").element);
  });

  it("у селекта стрелка открывает список, Escape возвращает фокус", async () => {
    const wrapper = track(
      mount(Field, {
        props: { kind: "select", label: "Город", options: ["Один", "Два"], modelValue: "Два" },
        attachTo: document.body,
      }),
    );
    const button = wrapper.get("button");
    await button.trigger("keydown", { key: "ArrowDown" });
    await nextTick();
    const selected = document.querySelector<HTMLElement>("[role='option'][aria-selected='true']");
    expect(button.attributes("aria-expanded")).toBe("true");
    expect(selected).toBeTruthy();
    expect(document.activeElement).toBe(selected);

    selected?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await nextTick();
    expect(wrapper.find("[role='listbox']").exists()).toBe(false);
    expect(document.activeElement).toBe(button.element);
  });
});

describe("menu", () => {
  it("в role=menu один пункт в Tab, снаружи пункт остаётся кнопкой", async () => {
    const MenuHost = defineComponent({
      components: { MenuListItem },
      template: `
        <div role="menu" aria-label="Команды">
          <MenuListItem label="Один" />
          <MenuListItem label="Два" :active="true" />
          <MenuListItem label="Три" />
        </div>
      `,
    });
    const wrapper = track(mount(MenuHost, { attachTo: document.body }));
    await nextTick();
    const host = wrapper.element;
    const buttons = [...host.querySelectorAll("button")];
    expect(buttons.map((button) => button.getAttribute("role"))).toEqual(["menuitem", "menuitem", "menuitem"]);
    expect(buttons.map((button) => button.getAttribute("tabindex"))).toEqual(["-1", "0", "-1"]);

    buttons[1].dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    await nextTick();
    expect(document.activeElement).toBe(buttons[2]);
    expect(buttons[2].getAttribute("tabindex")).toBe("0");
    expect(buttons[1].getAttribute("tabindex")).toBe("-1");

    buttons[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    await nextTick();
    expect(document.activeElement).toBe(buttons[0]);

    const alone = track(mount(MenuListItem, { props: { label: "Пункт" }, attachTo: document.body }));
    expect(alone.attributes("role")).toBeUndefined();
    expect(alone.attributes("tabindex")).toBeUndefined();
    await expectClean(host);
  });
});

describe("tree", () => {
  it("ходит по видимым узлам, стрелки раскрывают ветку и возвращают к родителю", async () => {
    const wrapper = track(
      mount(TreePanel, {
        props: {
          groups: [
            {
              id: "p",
              label: "Шкаф",
              open: true,
              items: [
                { id: "a", label: "Линия" },
                { id: "b", label: "Опора", state: "selected" },
              ],
            },
            { id: "q", label: "Узел", open: false, items: [{ id: "c", label: "Внутри" }] },
          ],
        },
        attachTo: document.body,
      }),
    );
    const items = wrapper.findAll("[role='treeitem']");
    expect(wrapper.find("[role='tree']").exists()).toBe(true);
    expect(items.map((item) => item.attributes("tabindex"))).toEqual(["-1", "-1", "0", "-1"]);
    expect(items[2].text()).toContain("Опора");
    expect(items[3].attributes("aria-labelledby")).toBeTruthy();

    await items[2].trigger("keydown", { key: "ArrowLeft" });
    expect(document.activeElement).toBe(items[0].element);

    await items[0].trigger("keydown", { key: "ArrowRight" });
    expect(document.activeElement).toBe(items[1].element);

    await items[1].trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[2].element);
    await items[2].trigger("keydown", { key: "ArrowDown" });
    expect(document.activeElement).toBe(items[3].element);
    await items[3].trigger("keydown", { key: "ArrowRight" });
    const toggles = wrapper.emitted("toggle");
    expect(toggles?.[toggles.length - 1]).toEqual(["q"]);
    expect(wrapper.findAll("[role='treeitem']").some((item) => item.text().includes("Внутри"))).toBe(false);

    await items[1].trigger("click");
    expect(wrapper.emitted("select")?.[0]).toEqual(["a"]);
    await expectClean(wrapper.get("[role='tree']").element);
  });
});

describe("grid", () => {
  it("месяц — сетка с одним днём в Tab, стрелки и PageDown ходят по датам", async () => {
    const wrapper = track(
      mount(Month, {
        props: { year: 2026, month: 2, selected: new Date(2026, 2, 15) },
        attachTo: document.body,
      }),
    );
    const grid = wrapper.get("[role='grid']");
    expect(grid.attributes("aria-label")).toBe("Март 2026");
    const cells = wrapper.findAll("[role='gridcell']");
    expect(tabbable(grid.element, "[role='gridcell']")).toHaveLength(1);
    const selected = cells.find((cell) => cell.attributes("tabindex") === "0");
    expect(selected?.text()).toBe("15");
    expect(selected?.attributes("aria-selected")).toBe("true");

    await selected!.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.findAll("[role='gridcell']").find((cell) => cell.attributes("tabindex") === "0")?.text()).toBe("16");

    await selected!.trigger("keydown", { key: "PageDown" });
    expect(wrapper.emitted("shift")?.[0]).toEqual([1]);
    await expectClean(grid.element);
  });

  it("годы — сетка, текущий год один в Tab", async () => {
    const wrapper = track(
      mount(Month, {
        props: { year: 2026, month: 4, view: "years" },
        attachTo: document.body,
      }),
    );
    const grid = wrapper.get("[role='grid']");
    expect(grid.attributes("aria-label")).toBe("Годы");
    const current = tabbable(grid.element, "[role='gridcell']");
    expect(current).toHaveLength(1);
    expect(current[0].textContent).toContain("2026");
    await wrapper.get("[role='gridcell'][tabindex='0']").trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.get("[role='gridcell'][tabindex='0']").text()).toContain("2027");
    await expectClean(grid.element);
  });
});

describe("вход пакета", () => {
  it("roving tabindex не экспортируется из src/index.ts", () => {
    const testsDir = (import.meta as unknown as { dirname: string }).dirname;
    const source = readFileSync(`${testsDir}/../src/index.ts`, "utf8");
    expect(source).not.toContain("roving-tabindex");
  });
});
