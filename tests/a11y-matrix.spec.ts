import { afterEach, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { axe } from "vitest-axe";
import type { Component } from "vue";
import * as kit from "../src/index";
import LogoS from "../src/components/LogoS.vue";

type Parent = { role: string; label: string };

type Case = {
  name: string;
  component: Component;
  props?: Record<string, unknown>;
  attrs?: Record<string, unknown>;
  slots?: Record<string, string>;
  parent?: Parent;
  /** Кнопка закрытия — Button windows внутри вкладки, как в файле. */
  tabClose?: boolean;
};

const opened: VueWrapper[] = [];

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
  document.body.innerHTML = "";
});

const textColumn = {
  id: "name",
  title: "Название",
  header: "plain" as const,
  width: { mode: "hug" as const },
  cell: "text" as const,
};
const filterColumn = { ...textColumn, header: "filter" as const, width: { mode: "flex" as const, minPx: 120 } };
const textRow = { id: "r1", cells: [{ kind: "text" as const, value: "ШУНО" }] };
const treeGroups = [{ label: "Устройства", open: true, items: [{ label: "ШУНО" }] }];

const cases: Case[] = [
  { name: "Icon", component: kit.Icon, props: { name: "close" } },
  { name: "Icon status", component: kit.Icon, props: { name: "status-info" } },
  { name: "Button", component: kit.Button, slots: { default: "Сохранить" } },
  { name: "Button disabled", component: kit.Button, props: { state: "disabled" }, slots: { default: "Сохранить" } },
  { name: "Button icon", component: kit.Button, props: { family: "icon" }, attrs: { "aria-label": "Карта" } },
  { name: "Link", component: kit.LinkText, slots: { default: "Документ" } },
  { name: "Link disabled", component: kit.LinkText, props: { state: "disabled" }, slots: { default: "Документ" } },
  {
    name: "Tab",
    component: kit.HorizontalTab,
    props: { label: "Обзор", selected: true },
    parent: { role: "tablist", label: "Разделы" },
  },
  {
    name: "Tab disabled",
    component: kit.HorizontalTab,
    props: { label: "Обзор", state: "disabled" },
    parent: { role: "tablist", label: "Разделы" },
  },
  { name: "Menu list", component: kit.MenuListItem, props: { label: "Пункт" } },
  { name: "Menu list disabled", component: kit.MenuListItem, props: { label: "Пункт", state: "disabled" } },
  { name: "Nav", component: kit.MenuNavItem, props: { label: "Карта" } },
  { name: "Nav collapsed", component: kit.MenuNavItem, props: { label: "Карта", density: "collapsed" } },
  { name: "Menu toggle", component: kit.MenuToggle, props: { view: "list" } },
  { name: "Menu toggle grid", component: kit.MenuToggle, props: { view: "grid" } },
  { name: "Menu group", component: kit.MenuGroup, props: { title: "Разделы" }, slots: { default: "Карта" } },
  { name: "Menu group collapsed", component: kit.MenuGroup, props: { title: "Разделы", density: "collapsed", heading: false } },
  { name: "Menu panels", component: kit.MenuPanels, props: { title: "Панели" } },
  { name: "Menu panels collapsed", component: kit.MenuPanels, props: { title: "Панели", density: "collapsed" } },
  { name: "Menu user", component: kit.MenuUser, props: { label: "Пользователь", name: "adminin" } },
  { name: "Menu clock", component: kit.MenuClock },
  { name: "Menu layouts", component: kit.MenuLayouts },
  { name: "Menu version", component: kit.MenuVersion },
  { name: "Field", component: kit.Field, props: { label: "Имя", modelValue: "ШУНО" } },
  { name: "Field textarea", component: kit.Field, props: { kind: "textarea", label: "Описание", state: "error", helper: "Нужен текст" } },
  { name: "Field select", component: kit.Field, props: { kind: "select", label: "Участок", options: ["Север", "Юг"], modelValue: "Север" } },
  { name: "Select menu", component: kit.SelectMenu, props: { label: "Участок", items: [{ label: "Север", state: "active" }, { label: "Юг" }] } },
  { name: "Select menu disabled", component: kit.SelectMenu, props: { label: "Участок", items: [{ label: "Север" }, { label: "Юг", state: "disabled" }] } },
  { name: "Checkbox", component: kit.Checkbox, attrs: { "aria-label": "Включить" } },
  { name: "Checkbox selected", component: kit.Checkbox, props: { selected: true, state: "read-only" }, attrs: { "aria-label": "Включить" } },
  {
    name: "Radio",
    component: kit.Radio,
    props: { selected: true },
    attrs: { "aria-label": "Да" },
    parent: { role: "radiogroup", label: "Режим" },
  },
  {
    name: "Radio disabled",
    component: kit.Radio,
    props: { state: "disabled" },
    attrs: { "aria-label": "Нет" },
    parent: { role: "radiogroup", label: "Режим" },
  },
  { name: "Toggle", component: kit.ToggleItem, props: { on: true }, attrs: { "aria-label": "Питание" } },
  { name: "Toggle disabled", component: kit.ToggleItem, props: { state: "disabled" }, attrs: { "aria-label": "Питание" } },
  { name: "Switcher", component: kit.SwitcherItems, props: { label: "Сутки" } },
  { name: "Switcher selected", component: kit.SwitcherItems, props: { label: "Сутки", selected: true, state: "disabled" } },
  { name: "Status", component: kit.StatusMark, props: { type: "success", label: "Связь" } },
  { name: "Status neutral", component: kit.StatusMark, props: { type: "neutral", label: "Нет данных" } },
  { name: "Label", component: kit.LabelS, props: { name: "hand" } },
  { name: "Label yes", component: kit.LabelS, props: { name: "yes" } },
  { name: "Divider", component: kit.Divider },
  { name: "Divider vertical", component: kit.Divider, props: { orientation: "vertical" } },
  { name: "Notification", component: kit.Notification, props: { tone: "info", message: "Сохранено" } },
  { name: "Notification danger", component: kit.Notification, props: { tone: "danger", message: "Нет связи", density: "compact", close: false } },
  { name: "Banner", component: kit.Banner, props: { tone: "warning", message: "Плановые работы", close: true } },
  { name: "Banner danger", component: kit.Banner, props: { tone: "danger", message: "Авария", close: true } },
  { name: "Event", component: kit.EventCard, props: { name: "Нет связи", date: "06.02.26", time: "12:40" } },
  { name: "Event error", component: kit.EventCard, props: { name: "Нет связи", date: "06.02.26", time: "12:40", state: "error" } },
  { name: "Overlay", component: kit.OverlayPanel, props: { kind: "dialog", title: "Заголовок", body: "Текст", inline: true } },
  { name: "Overlay danger", component: kit.OverlayPanel, props: { kind: "confirm-danger", title: "Удалить", body: "Запись исчезнет", inline: true } },
  { name: "Popover", component: kit.Popover, props: { title: "Подсказка", body: "Текст" } },
  { name: "Popover actions", component: kit.Popover, props: { title: "Подсказка", body: "Текст" }, slots: { actions: '<button type="button">Закрыть</button>' } },
  { name: "Ctx option", component: kit.CtxOption, props: { title: "Слои", sub: "Карта" } },
  { name: "Ctx option active", component: kit.CtxOption, props: { title: "Слои", sub: "Карта", state: "active" } },
  { name: "AI option", component: kit.AiOptionMenu, props: { title: "Сводка" } },
  { name: "AI option active", component: kit.AiOptionMenu, props: { title: "Сводка", state: "active" } },
  { name: "Slider", component: kit.Slider, props: { modelValue: 2, min: 0, max: 10, ariaLabel: "Яркость" } },
  { name: "Slider disabled", component: kit.Slider, props: { modelValue: 2, min: 0, max: 10, ariaLabel: "Яркость", disabled: true } },
  { name: "Date picker", component: kit.DatePicker, props: { label: "Дата", modelValue: "06.02.2026" } },
  { name: "Date picker disabled", component: kit.DatePicker, props: { label: "Дата", disabled: true } },
  { name: "Calendar", component: kit.CalendarCard, props: { months: 1, start: "01.02.2026", end: "06.02.2026" } },
  { name: "Month", component: kit.Month, props: { year: 2026, month: 1 } },
  { name: "Month years", component: kit.Month, props: { year: 2026, month: 1, view: "years" } },
  { name: "Day", component: kit.DayCell, props: { label: "12" } },
  { name: "Day disabled", component: kit.DayCell, props: { label: "12", disabled: true, type: "today" } },
  { name: "Table journal", component: kit.DataTable, props: { kind: "journal", columns: [textColumn], rows: [textRow] } },
  { name: "Table filter", component: kit.DataTable, props: { kind: "journal", columns: [filterColumn], rows: [textRow] } },
  { name: "Table catalog", component: kit.DataTable, props: { kind: "catalog", columns: [textColumn], rows: [textRow] } },
  { name: "Data grid", component: kit.DataGrid, props: { title: "Нагрузка", columns: [textColumn], rows: [textRow] } },
  {
    name: "Data grid empty",
    component: kit.DataGrid,
    props: { title: "Нагрузка", columns: [textColumn], rows: [], empty: { title: "Пусто", supporting: "Нет строк" } },
  },
  { name: "Data list", component: kit.DataList, props: { title: "Объекты", items: [{ id: "1", title: "ШУНО" }] } },
  { name: "Data list disabled", component: kit.DataList, props: { title: "Объекты", items: [{ id: "1", title: "ШУНО", state: "disabled" }] } },
  {
    name: "Data item",
    component: kit.DataListItem,
    props: { title: "ШУНО", supporting: "Север" },
    parent: { role: "listbox", label: "Объекты" },
  },
  {
    name: "Data item selected",
    component: kit.DataListItem,
    props: { title: "ШУНО", state: "selected" },
    parent: { role: "listbox", label: "Объекты" },
  },
  { name: "Property list", component: kit.PropertyList, props: { title: "Шкаф", rows: [{ label: "Адрес", value: "12" }] } },
  { name: "Property row", component: kit.PropertyRow, props: { label: "Адрес", value: "12" } },
  { name: "Property row danger", component: kit.PropertyRow, props: { label: "Связь", value: "Нет", danger: true, divider: false } },
  { name: "Graph tooltip", component: kit.GraphTooltip, props: { value: "12 кВт", series: "Фаза A", phase: "L1" } },
  { name: "Column settings", component: kit.ColumnSettings, props: { values: ["Север", "Юг"] } },
  { name: "Column settings hide", component: kit.ColumnSettings, props: { sort: false, filter: false, hide: true } },
  { name: "Tree", component: kit.TreePanel, props: { groups: treeGroups } },
  { name: "Tree controls", component: kit.TreePanel, props: { groups: treeGroups, showControls: true } },
  { name: "Menu main", component: kit.MenuMain },
  {
    name: "Menu main group",
    component: kit.MenuMain,
    props: { groups: [{ title: "Разделы", items: [{ id: "map", label: "Карта", icon: "map" }] }] },
  },
  {
    name: "Label header",
    component: kit.LabelHeader,
    props: { label: "Обзор" },
    parent: { role: "tablist", label: "Экраны" },
    tabClose: true,
  },
  {
    name: "Label header disabled",
    component: kit.LabelHeader,
    props: { label: "Обзор", state: "disabled" },
    parent: { role: "tablist", label: "Экраны" },
  },
  { name: "Header screen", component: kit.HeaderScreen, props: { title: "Журнал" } },
  {
    name: "Header screen tabs",
    component: kit.HeaderScreen,
    props: { type: "more", title: "Обзор", tabs: [{ id: "map", label: "Карта" }] },
    tabClose: true,
  },
  { name: "App shell", component: kit.AppShell, props: { title: "Журнал", inline: true } },
  {
    name: "App shell tabs",
    component: kit.AppShell,
    props: { title: "Журнал", inline: true, screenHeader: "more", tabs: [{ id: "map", label: "Карта" }] },
    tabClose: true,
  },
  { name: "Login", component: kit.LoginForm },
  { name: "Login fields", component: kit.LoginForm, slots: { default: '<input aria-label="Логин" />' } },
  { name: "Marker", component: kit.Marker, props: { type: "info", title: "ШУНО", events: ["Нет связи"] } },
  { name: "Marker danger", component: kit.Marker, props: { type: "danger", title: "ШУНО", events: ["Авария"], position: "top-left" } },
  { name: "Logo", component: LogoS },
];

function isVue(value: unknown): boolean {
  return !!value && typeof value === "object" && ("setup" in value || "render" in value);
}

function axeRoot(wrapper: VueWrapper): Element {
  if (wrapper.element instanceof Element) return wrapper.element;
  return wrapper.get(".g-overlay").element;
}

async function expectClean(element: Element, tabClose = false) {
  const results = await axe(element, {
    rules: {
      "color-contrast": { enabled: false },
      region: { enabled: false },
      // Вкладка файла содержит Button windows «Закрыть». Это кадр, не второе состояние.
      "nested-interactive": { enabled: !tabClose },
    },
  });
  expect(results).toHaveNoViolations();
}

describe("матрица axe", () => {
  it("покрывает каждый публичный компонент и внутренний LogoS", () => {
    const covered = new Set(cases.map((item) => item.component));
    const components = Object.keys(kit).filter((key) => isVue(kit[key as keyof typeof kit]));
    const missing = components.filter((name) => !covered.has(kit[name as keyof typeof kit] as Component));
    expect(missing).toEqual([]);
    expect(covered.has(LogoS)).toBe(true);
  });

  it.each(cases)("$name", async (item) => {
    let attachTo: HTMLElement | undefined;
    if (item.parent) {
      attachTo = document.createElement("div");
      attachTo.setAttribute("role", item.parent.role);
      attachTo.setAttribute("aria-label", item.parent.label);
      document.body.appendChild(attachTo);
    }
    const wrapper = mount(item.component, {
      props: item.props,
      attrs: item.attrs,
      slots: item.slots,
      attachTo,
    });
    opened.push(wrapper);
    await expectClean(axeRoot(wrapper), item.tabClose);
  });
});
