import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import Checkbox from "../src/components/Checkbox.vue";
import DataListItem from "../src/components/DataListItem.vue";
import DayCell from "../src/components/DayCell.vue";
import HeaderScreen from "../src/components/HeaderScreen.vue";
import HorizontalTab from "../src/components/HorizontalTab.vue";
import LabelHeader from "../src/components/LabelHeader.vue";
import LinkText from "../src/components/LinkText.vue";
import MenuListItem from "../src/components/MenuListItem.vue";
import MenuNavItem from "../src/components/MenuNavItem.vue";
import Radio from "../src/components/Radio.vue";
import SelectMenu from "../src/components/SelectMenu.vue";
import Slider from "../src/components/Slider.vue";
import SwitcherItems from "../src/components/SwitcherItems.vue";
import ToggleItem from "../src/components/ToggleItem.vue";
import { readComponentsCss } from "./css-rules";
import { buttonFamilies, expectFillPriority, type FamilyPriority } from "./state-priority";

const css = readComponentsCss();

const families: FamilyPriority[] = [
  { name: "Button", root: ".g-button", gate: ":not(:disabled)", branches: buttonFamilies() },
  { name: "Link", root: ".g-link", gate: ':not([aria-disabled="true"])' },
  { name: "Tab", root: ".g-tab", gate: ":not(:disabled)" },
  { name: "Menu list", root: ".g-menu-item", gate: ":not(:disabled)", hoverAlso: ':not([data-active="true"])' },
  { name: "Nav", root: ".g-nav", gate: ":not(:disabled)" },
  { name: "Select menu", root: ".g-select-menu__item", gate: ":not(:disabled)" },
  { name: "Checkbox", root: ".g-check", gate: ":not(:disabled)", hoverAlso: ':not([aria-readonly="true"])' },
  { name: "Radio", root: ".g-radio", gate: ":not(:disabled)", hoverAlso: ':not([aria-readonly="true"])' },
  { name: "Toggle", root: ".g-toggle", gate: ":not(:disabled)", hoverAlso: ':not([aria-readonly="true"])' },
  { name: "Switcher", root: ".g-switcher", gate: ":not(:disabled)" },
  { name: "Slider", root: ".g-slider", gate: ":not([data-disabled])", hoverAlso: ":not([data-readonly])" },
  { name: "Day", root: ".g-day", gate: ":not(:disabled)" },
  { name: "Field", root: ".g-field", focus: [":focus-within"] },
  { name: "Data item", root: ".g-data-item" },
  { name: "Label header", root: ".g-label-header" },
  { name: "Table row", root: '.g-table[data-kind="catalog"] tbody tr', disabled: false },
  { name: "Tree leaf", root: ".g-tree__row--leaf", disabled: false },
  { name: "Tree expander", root: ".g-tree__expander", gate: ":not(:disabled)" },
  // Кнопка закрытия одна на Banner и Notification. Своей заливки указателя в файле нет.
  { name: "Feedback close", root: ".g-feedback__close", pointer: false },
  { name: "Menu toggle", root: ".g-menu-toggle__btn", live: ".g-menu-toggle__btn", disabled: false },
  // Выход — Button. У блока пользователя своей заливки нет.
  { name: "Menu user", root: ".g-menu-user", pointer: false },
  { name: "Popover", root: ".g-popover", pointer: false },
  { name: "Ctx option", root: ".g-ctx-option", pointer: false },
  { name: "AI option", root: ".g-ai-option", pointer: false },
  { name: "Column settings", root: ".g-colset__item", live: ".g-colset__item", disabled: false },
  // Вкладки шапки — Label header. У кадра шапки своей заливки указателя нет.
  { name: "Header screen", root: ".g-screen-header", pointer: false },
  // Отправка — Button.
  { name: "Login", root: ".g-login", pointer: false },
];

describe("приоритет заливки", () => {
  it.each(families)("$name", (spec) => {
    expectFillPriority(css, spec);
  });
});

describe("disabled не принимает действие", () => {
  it("ссылка", () => {
    const wrapper = mount(LinkText, { props: { state: "disabled" }, slots: { default: "Документ" } });
    const link = wrapper.get("a");
    expect(link.attributes("aria-disabled")).toBe("true");
    expect(link.attributes("tabindex")).toBe("-1");
    const event = new MouseEvent("click", { bubbles: true, cancelable: true });
    link.element.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
  });

  it.each([
    ["tab", HorizontalTab, { label: "Обзор" }],
    ["menu", MenuListItem, { label: "Пункт" }],
    ["nav", MenuNavItem, { label: "Карта" }],
    ["checkbox", Checkbox, {}],
    ["radio", Radio, {}],
    ["toggle", ToggleItem, {}],
    ["switcher", SwitcherItems, { label: "Сутки" }],
    ["day", DayCell, { label: "1", disabled: true }],
  ] as const)("%s", (_name, component, props) => {
    const wrapper = mount(component, {
      props: _name === "day" ? props : { ...props, state: "disabled" },
    });
    expect((wrapper.get("button").element as HTMLButtonElement).disabled).toBe(true);
  });

  it("пункт меню выбора", async () => {
    const wrapper = mount(SelectMenu, {
      props: { items: [{ label: "Можно" }, { label: "Нельзя", state: "disabled" }] },
    });
    const [enabled, disabled] = wrapper.findAll("button");
    await disabled.trigger("click");
    expect(wrapper.emitted("select")).toBeUndefined();
    await enabled.trigger("click");
    expect(wrapper.emitted("select")?.[0]).toEqual(["Можно"]);
  });

  it("строка списка и вкладка-заголовок", async () => {
    const row = mount(DataListItem, { props: { title: "Строка", state: "disabled" } });
    expect(row.get("[role='option']").attributes("aria-disabled")).toBe("true");
    await row.trigger("click");
    expect(row.emitted("select")).toBeUndefined();

    const tab = mount(LabelHeader, { props: { label: "Вкладка", state: "disabled" } });
    expect(tab.get("[role='tab']").attributes("aria-disabled")).toBe("true");
    await tab.trigger("click");
    expect(tab.emitted("select")).toBeUndefined();
  });

  it("read-only не переключает checkbox, radio и toggle", async () => {
    const checkbox = mount(Checkbox, { props: { state: "read-only", selected: true } });
    await checkbox.trigger("click");
    expect(checkbox.emitted("update:selected")).toBeUndefined();

    const radio = mount(Radio, { props: { state: "read-only" } });
    await radio.trigger("click");
    expect(radio.emitted("update:selected")).toBeUndefined();

    const toggle = mount(ToggleItem, { props: { state: "read-only", on: true } });
    await toggle.trigger("click");
    expect(toggle.emitted("update:on")).toBeUndefined();
  });

  it("вкладки HeaderScreen — это LabelHeader", () => {
    const wrapper = mount(HeaderScreen, {
      props: {
        type: "more",
        title: "Обзор",
        tabs: [{ id: "map", label: "Карта", state: "disabled" }],
      },
    });
    const tabs = wrapper.findAll("[role='tab']");
    expect(tabs).toHaveLength(2);
    expect(tabs[1].attributes("aria-disabled")).toBe("true");
  });

  it("слайдер disabled не принимает ввод", async () => {
    const wrapper = mount(Slider, { props: { modelValue: 2, min: 0, max: 10, disabled: true } });
    const input = wrapper.get("input");
    expect((input.element as HTMLInputElement).disabled).toBe(true);
    await input.setValue("8");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });
});

describe("живое действие доходит", () => {
  it("checkbox и toggle меняют значение", async () => {
    const checkbox = mount(Checkbox, { props: { selected: false } });
    await checkbox.trigger("click");
    expect(checkbox.emitted("update:selected")?.[0]).toEqual([true]);

    const toggle = mount(ToggleItem, { props: { on: false } });
    await toggle.trigger("click");
    expect(toggle.emitted("update:on")?.[0]).toEqual([true]);
  });

  it("вкладка и пункт меню сообщают выбор", async () => {
    const tab = mount(HorizontalTab, { props: { label: "Обзор" } });
    await tab.trigger("click");
    expect(tab.emitted("update:selected")?.[0]).toEqual([true]);

    const item = mount(MenuListItem, { props: { label: "Пункт" } });
    await item.trigger("click");
    expect(item.emitted("update:active")?.[0]).toEqual([true]);
  });
});
