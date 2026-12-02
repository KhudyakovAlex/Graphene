import { afterEach, describe, expect, it } from "vitest";
import { mount, type DOMWrapper, type VueWrapper } from "@vue/test-utils";
import DataGrid from "../src/components/DataGrid.vue";
import DataTable, {
  type ActionId,
  type StatusType,
  type TableColumn,
  type TableKind,
  type TableRow,
} from "../src/components/DataTable.vue";
import Icon from "../src/components/Icon.vue";

const opened: VueWrapper[] = [];

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
});

function keep<T extends VueWrapper>(wrapper: T): T {
  opened.push(wrapper);
  return wrapper;
}

function mountTable(kind: TableKind, columns: TableColumn[], rows: TableRow[]) {
  return keep(mount(DataTable, { props: { kind, columns, rows } }));
}

// `.get()` возвращает Omit<DOMWrapper, "exists"> — это не класс DOMWrapper.
function buttonLabels(root: {
  findAll(selector: string): Array<{ attributes(name: string): string | undefined }>;
}) {
  return root.findAll("button").map((button) => button.attributes("aria-label") ?? "");
}

function headers(wrapper: VueWrapper) {
  return wrapper.findAll("thead th");
}

function headerByTitle(wrapper: VueWrapper, title: string) {
  const found = headers(wrapper).find((header) => {
    const node = header.find(".g-table__th-title");
    return node.exists() && node.text() === title;
  });
  if (!found) throw new Error(title);
  return found;
}

function rowsOf(wrapper: VueWrapper) {
  return wrapper.findAll("tbody tr").filter((row) => row.attributes("data-section") === undefined);
}

function rowByText(wrapper: VueWrapper, text: string) {
  const found = rowsOf(wrapper).find((row) => row.text().includes(text));
  if (!found) throw new Error(text);
  return found;
}

function kindsOf(row: DOMWrapper<Element>) {
  return row.findAll("td").map((cell) => cell.attributes("data-kind"));
}

function trackWidths(wrapper: VueWrapper) {
  return wrapper.findAll("col").map((col) => (col.element as HTMLElement).style.width);
}

function tableMin(wrapper: VueWrapper) {
  return (wrapper.get("table").element as HTMLElement).style.minWidth;
}

function expectColumns(wrapper: VueWrapper, widths: string[], min: string) {
  expect(trackWidths(wrapper)).toEqual(widths);
  expect(tableMin(wrapper)).toBe(min);
  expect(wrapper.findAll("col")).toHaveLength(widths.length);
  expect(headers(wrapper)).toHaveLength(widths.length);
  const body = rowsOf(wrapper);
  expect(body.length).toBeGreaterThan(0);
  for (const row of body) expect(row.findAll("td")).toHaveLength(widths.length);
  for (const cell of wrapper.findAll("th, td")) {
    expect((cell.element as HTMLElement).style.width).toBe("");
  }
}

const matrixColumns: TableColumn[] = [
  { id: "sel", title: "", header: "plain", width: { mode: "fixed", px: 40 }, cell: "checkbox" },
  { id: "name", title: "Название", header: "filter", width: { mode: "flex", minPx: 120 }, cell: "text" },
  { id: "mode", title: "Режим управления", header: "filter", width: { mode: "flex", minPx: 120 }, cell: "text" },
  { id: "area", title: "Участок", header: "filter", width: { mode: "flex", minPx: 120 }, cell: "text" },
  { id: "conn", title: "Связь", header: "filter", width: { mode: "flex", minPx: 120 }, cell: "status", statusLabel: true },
  { id: "door", title: "Дверь", header: "filter", width: { mode: "flex", minPx: 120 }, cell: "status", statusLabel: true },
];

function matrixRows(): TableRow[] {
  return [
    {
      id: "m1",
      tone: "danger",
      cells: [
        { kind: "checkbox", checked: true },
        { kind: "text", value: "ШУНО-01 · Проспект Ленина" },
        { kind: "text", value: "Автоматический" },
        { kind: "text", value: "Центр" },
        { kind: "status", type: "success", label: "Норма" },
        { kind: "status", type: "neutral", label: "Закрыта" },
      ],
    },
    {
      id: "m2",
      cells: [
        { kind: "checkbox", checked: false },
        { kind: "text", value: "ШУНО-02 · Южный участок" },
        { kind: "text", value: "Ручной" },
        { kind: "text", value: "Юг" },
        { kind: "status", type: "warning", label: "Ниже нормы" },
        { kind: "status", type: "danger", label: "Авария" },
      ],
    },
  ];
}

const journalColumns: TableColumn[] = [
  { id: "num", title: "№", header: "filter", settings: false, width: { mode: "fixed", px: 120 }, cell: "text" },
  { id: "st", title: "", header: "plain", width: { mode: "fixed", px: 40 }, cell: "status", statusLabel: false },
  { id: "time", title: "Время", header: "filter", width: { mode: "flex", minPx: 160 }, cell: "text" },
  { id: "msg", title: "Событие", header: "filter", width: { mode: "flex", minPx: 160 }, cell: "text" },
  { id: "extra", title: "Доп.", header: "filter", width: { mode: "fixed", px: 24 }, cell: "hide" },
];

function journalRows(): TableRow[] {
  return [
    {
      id: "j1",
      tone: "danger",
      cells: [
        { kind: "text", value: "125" },
        { kind: "status", type: "danger", label: "Авария" },
        { kind: "text", value: "06.02.26 15:40:25" },
        { kind: "text", value: "Нет связи с ШУНО-02" },
        { kind: "hide" },
      ],
    },
    {
      id: "j2",
      tone: "warning",
      cells: [
        { kind: "text", value: "124" },
        { kind: "status", type: "warning", label: "Ниже нормы" },
        { kind: "text", value: "06.02.26 15:32:10" },
        { kind: "text", value: "Напряжение ниже нормы" },
        { kind: "text", value: "Сеть" },
      ],
    },
    {
      id: "j3",
      tone: "info",
      cells: [
        { kind: "text", value: "123" },
        { kind: "status", type: "info", label: "Справка" },
        { kind: "text", value: "06.02.26 15:10:00" },
        { kind: "text", value: "Переключение расписания" },
        { kind: "hide" },
      ],
    },
    {
      id: "j4",
      tone: "none",
      cells: [
        { kind: "text", value: "122" },
        { kind: "status", type: "success", label: "Включен" },
        { kind: "text", value: "06.02.26 14:55:00" },
        { kind: "text", value: "Команда выполнена" },
        { kind: "hide" },
      ],
    },
  ];
}

const catalogColumns: TableColumn[] = [
  { id: "name", title: "Название", header: "plain", width: { mode: "flex", minPx: 80 }, cell: "text" },
  { id: "state", title: "Состояние", header: "plain", width: { mode: "flex", minPx: 80 }, cell: "toggle" },
  { id: "actions", title: "Действия", header: "plain", width: { mode: "hug" }, cell: "action" },
];

function catalogRows(): TableRow[] {
  return [
    {
      id: "c1",
      tone: "warning",
      cells: [
        { kind: "text", value: "ШУНО-01 · Проспект Ленина" },
        { kind: "toggle", on: true },
        { kind: "action", actions: ["map", "edit", "trash"] },
      ],
    },
    {
      id: "c2",
      cells: [
        { kind: "text", value: "ШУНО-02 · Южный участок" },
        { kind: "toggle", on: false },
        { kind: "action", actions: ["map", "edit", "trash"] },
      ],
    },
  ];
}

const scheduleColumns: TableColumn[] = [
  { id: "name", title: "Название", header: "plain", width: { mode: "flex", minPx: 160 }, cell: "text" },
  { id: "type", title: "Тип", header: "plain", width: { mode: "fixed", px: 128 }, cell: "label" },
  { id: "active", title: "Активно", header: "plain", width: { mode: "fixed", px: 80 }, cell: "label" },
  { id: "date", title: "Обновлено", header: "plain", width: { mode: "flex", minPx: 160 }, cell: "text" },
  { id: "actions", title: "Действия", header: "plain", width: { mode: "hug" }, cell: "action" },
];

function scheduleRows(): TableRow[] {
  return [
    {
      id: "s1",
      cells: [
        { kind: "text", value: "Дополнительное ручное рабочие" },
        { kind: "label", name: "hand" },
        { kind: "label", name: "no" },
        { kind: "text", value: "18.05.26" },
        { kind: "action", actions: ["edit", "trash"] },
      ],
    },
    {
      id: "s2",
      preview: "hover",
      cells: [
        { kind: "text", value: "Дополнительное ручное нерабочие" },
        { kind: "label", name: "astro" },
        { kind: "label", name: "yes" },
        { kind: "text", value: "18.05.26" },
        { kind: "action", actions: ["edit", "trash"] },
      ],
    },
  ];
}

describe("DataTable: три вида", () => {
  it("шкаф собирает checkbox, текст и статус с подписью", () => {
    const wrapper = mountTable("matrix", matrixColumns, matrixRows());
    const row = rowByText(wrapper, "ШУНО-01");
    const filter = headerByTitle(wrapper, "Название");
    const tools = filter.findAll("button");

    expect(wrapper.classes()).toContain("g-table-scroll");
    expect(wrapper.get("table").attributes("data-kind")).toBe("matrix");
    expect(wrapper.get("table").classes()).toContain("g-table");
    expect(headerByTitle(wrapper, "").attributes("data-header")).toBe("plain");
    expect(headerByTitle(wrapper, "").attributes("data-cell")).toBe("checkbox");
    expect(buttonLabels(headerByTitle(wrapper, ""))).toEqual([]);
    expect(filter.attributes("data-header")).toBe("filter");
    expect(filter.attributes("data-cell")).toBe("text");
    expect(filter.get(".g-table__th-title").classes()).toContain("g-text-body-s");
    expect(buttonLabels(filter)).toEqual([
      "Скрыть колонку Название",
      "Сортировка по возрастанию",
      "Фильтр",
      "Настройки колонки Название",
    ]);
    expect(tools.map((button) => button.attributes("data-family"))).toEqual(["icon", "icon", "icon", "arrow"]);
    expect(tools.map((button) => button.attributes("data-size"))).toEqual(["m", "m", "m", "s"]);
    expect(headerByTitle(wrapper, "Режим управления").attributes("data-cell")).toBe("text");
    expect(headerByTitle(wrapper, "Участок").attributes("data-cell")).toBe("text");

    expect(kindsOf(row)).toEqual(["checkbox", "text", "text", "text", "status", "status"]);
    expect(row.findAll("td[data-kind='text']").map((cell) => cell.text())).toEqual([
      "ШУНО-01 · Проспект Ленина",
      "Автоматический",
      "Центр",
    ]);
    expect(row.get(".g-table__text").classes()).toContain("g-text-body-m");
    expect(row.get("[role='checkbox']").attributes("aria-checked")).toBe("true");
    expect(row.findAll("td[data-kind='status']").map((cell) => cell.attributes("data-label"))).toEqual(["true", "true"]);
    expect(row.findAll(".g-status").map((mark) => mark.attributes("data-type"))).toEqual(["success", "neutral"]);
    expect(row.findAll(".g-status").map((mark) => mark.text())).toEqual(["Норма", "Закрыта"]);
    expect(row.find("[role='switch']").exists()).toBe(false);
    expect(row.find("td[data-kind='action']").exists()).toBe(false);
    expect(row.find(".g-label").exists()).toBe(false);
    expect(wrapper.find("[data-tone]").exists()).toBe(false);
  });

  it("журнал собирает текст, одну иконку и скрытую колонку", () => {
    const wrapper = mountTable("journal", journalColumns, journalRows());
    const row = rowByText(wrapper, "Нет связи");
    const number = headerByTitle(wrapper, "№");
    const hidden = wrapper.get("th[data-hide]");

    expect(wrapper.get("table").attributes("data-kind")).toBe("journal");
    expect(number.attributes("data-header")).toBe("filter");
    expect(buttonLabels(number)).toEqual(["Скрыть колонку №"]);
    expect(headers(wrapper).find((header) => header.attributes("data-cell") === "status")?.attributes("data-header")).toBe("plain");
    expect(buttonLabels(headerByTitle(wrapper, "Время"))).toEqual([
      "Скрыть колонку Время",
      "Сортировка по возрастанию",
      "Фильтр",
      "Настройки колонки Время",
    ]);
    expect(hidden.attributes("data-cell")).toBe("hide");
    expect(hidden.attributes("data-header")).toBe("filter");
    expect(buttonLabels(hidden)).toEqual(["Показать колонку Доп."]);

    expect(kindsOf(row)).toEqual(["text", "status", "text", "text", "hide"]);
    expect(row.get("td[data-kind='status']").attributes("data-label")).toBe("false");
    expect(row.get("td[data-kind='status']").text()).toBe("");
    expect(row.get("td[data-kind='status']").findComponent(Icon).props("name")).toBe("status-danger");
    expect(row.get("td[data-kind='hide']").text()).toBe("");
    expect(wrapper.text()).not.toContain("Сеть");
    expect(wrapper.text()).not.toContain("Авария");
    expect(row.find("[role='checkbox']").exists()).toBe(false);
    expect(row.find("[role='switch']").exists()).toBe(false);
    expect(row.find("td[data-kind='action']").exists()).toBe(false);
    expect(row.find(".g-label").exists()).toBe(false);
  });

  it("справочник собирает текст, тумблер и действия без шапки-фильтра", () => {
    const wrapper = mountTable("catalog", catalogColumns, catalogRows());
    const first = rowByText(wrapper, "ШУНО-01");
    const second = rowByText(wrapper, "ШУНО-02");

    expect(wrapper.get("table").attributes("data-kind")).toBe("catalog");
    expect(wrapper.find("thead button").exists()).toBe(false);
    expect(headers(wrapper).map((header) => header.attributes("data-header"))).toEqual(["plain", "plain", "plain"]);
    expect(headers(wrapper).map((header) => header.get(".g-table__th-title").text())).toEqual(["Название", "Состояние", "Действия"]);
    expect(kindsOf(first)).toEqual(["text", "toggle", "action"]);
    expect(first.get("[role='switch']").attributes("aria-checked")).toBe("true");
    expect(second.get("[role='switch']").attributes("aria-checked")).toBe("false");
    expect(buttonLabels(first.get("td[data-kind='action']"))).toEqual(["Показать на карте", "Редактировать", "Удалить"]);
    expect(first.find(".g-status").exists()).toBe(false);
    expect(first.find("[role='checkbox']").exists()).toBe(false);
    expect(first.find(".g-label").exists()).toBe(false);
    expect(wrapper.find("[data-tone]").exists()).toBe(false);
  });

  it("расписание собирает ярлыки и два действия", () => {
    const wrapper = mountTable("catalog", scheduleColumns, scheduleRows());
    const hand = rowByText(wrapper, "Дополнительное ручное рабочие");
    const astro = rowByText(wrapper, "Дополнительное ручное нерабочие");

    expect(wrapper.get("table").attributes("data-kind")).toBe("catalog");
    expect(wrapper.find("thead button").exists()).toBe(false);
    expect(headers(wrapper).map((header) => header.attributes("data-cell"))).toEqual(["text", "label", "label", "text", "action"]);
    expect(kindsOf(hand)).toEqual(["text", "label", "label", "text", "action"]);
    expect(hand.findAll(".g-label").map((label) => label.attributes("data-name"))).toEqual(["hand", "no"]);
    expect(hand.findAll(".g-label").map((label) => label.text())).toEqual(["Ручное", "Нет"]);
    expect(astro.findAll(".g-label").map((label) => label.attributes("data-name"))).toEqual(["astro", "yes"]);
    expect(astro.findAll(".g-label").map((label) => label.text())).toEqual(["Астро", "Да"]);
    expect(buttonLabels(hand.get("td[data-kind='action']"))).toEqual(["Редактировать", "Удалить"]);
    expect(hand.find(".g-status").exists()).toBe(false);
    expect(hand.find("[role='checkbox']").exists()).toBe(false);
    expect(hand.find("[role='switch']").exists()).toBe(false);
  });
});

describe("DataTable: выбор строки", () => {
  it("клик по строке справочника отмечает одну, тумблер и действие строку не меняют", async () => {
    let rows = catalogRows();
    const wrapper = mountTable("catalog", catalogColumns, rows);

    expect(rowsOf(wrapper).map((row) => row.attributes("data-state"))).toEqual([undefined, undefined]);

    await rowByText(wrapper, "ШУНО-02").trigger("click");
    expect(wrapper.emitted("row-click")).toEqual([["c2"]]);
    expect(wrapper.emitted("action")).toBeUndefined();
    expect(wrapper.emitted("update:toggle")).toBeUndefined();

    rows = rows.map((row) => ({ ...row, state: row.id === "c2" ? "selected" : undefined }));
    await wrapper.setProps({ rows });
    expect(rowByText(wrapper, "ШУНО-02").attributes("data-state")).toBe("selected");
    expect(rowByText(wrapper, "ШУНО-02").attributes("data-preview")).toBeUndefined();
    expect(rowByText(wrapper, "ШУНО-01").attributes("data-state")).toBeUndefined();

    await rowByText(wrapper, "ШУНО-01").get("[role='switch']").trigger("click");
    expect(wrapper.emitted("update:toggle")).toEqual([[{ rowId: "c1", columnIndex: 1, on: false }]]);
    expect(wrapper.emitted("row-click")).toEqual([["c2"]]);
    rows = rows.map((row) => row.id === "c1"
      ? { ...row, cells: row.cells.map((cell, index) => index === 1 && cell.kind === "toggle" ? { ...cell, on: false } : cell) }
      : row);
    await wrapper.setProps({ rows });
    expect(rowByText(wrapper, "ШУНО-01").get("[role='switch']").attributes("aria-checked")).toBe("false");
    expect(rowByText(wrapper, "ШУНО-02").attributes("data-state")).toBe("selected");

    await rowByText(wrapper, "ШУНО-02").get("button[aria-label='Удалить']").trigger("click");
    expect(wrapper.emitted("action")).toEqual([[{ rowId: "c2", action: "trash" }]]);
    expect(wrapper.emitted("row-click")).toHaveLength(1);
    expect(rowByText(wrapper, "ШУНО-02").attributes("data-state")).toBe("selected");

    await rowByText(wrapper, "ШУНО-01").trigger("click");
    rows = rows.map((row) => ({ ...row, state: row.id === "c1" ? "selected" : undefined }));
    await wrapper.setProps({ rows });
    expect(wrapper.emitted("row-click")?.[1]).toEqual(["c1"]);
    expect(rowByText(wrapper, "ШУНО-01").attributes("data-state")).toBe("selected");
    expect(rowByText(wrapper, "ШУНО-02").attributes("data-state")).toBeUndefined();
  });

  it("hover строки — preview, выбранная строка — selected", () => {
    const rows = catalogRows().map((row, index) => (index === 1 ? { ...row, preview: "hover" as const } : row));
    const wrapper = mountTable("catalog", catalogColumns, rows);

    expect(rowByText(wrapper, "ШУНО-02").attributes("data-preview")).toBe("hover");
    expect(rowByText(wrapper, "ШУНО-02").attributes("data-state")).toBeUndefined();
    expect(rowByText(wrapper, "ШУНО-01").attributes("data-preview")).toBeUndefined();
    expect(rowByText(wrapper, "ШУНО-01").attributes("data-state")).toBeUndefined();
  });

  it("checkbox шкафа шлёт своё событие и оставляет строку без selected", async () => {
    const wrapper = mountTable("matrix", matrixColumns, matrixRows());
    const row = rowByText(wrapper, "ШУНО-01");

    expect(row.attributes("data-state")).toBeUndefined();
    expect(row.get("[role='checkbox']").attributes("aria-checked")).toBe("true");

    await row.get("[role='checkbox']").trigger("click");
    expect(wrapper.emitted("update:checkbox")).toEqual([[{ rowId: "m1", columnIndex: 0, checked: false }]]);
    expect(wrapper.emitted("row-click")).toBeUndefined();
    expect(row.get("[role='checkbox']").attributes("aria-checked")).toBe("true");

    const rows = matrixRows();
    const cell = rows[0].cells[0];
    if (cell.kind !== "checkbox") throw new Error("checkbox");
    cell.checked = false;
    await wrapper.setProps({ rows });
    expect(rowByText(wrapper, "ШУНО-01").get("[role='checkbox']").attributes("aria-checked")).toBe("false");
    expect(rowByText(wrapper, "ШУНО-01").attributes("data-state")).toBeUndefined();

    await rowByText(wrapper, "ШУНО-01").get("td[data-kind='text']").trigger("click");
    expect(wrapper.emitted("row-click")).toEqual([["m1"]]);
    expect(wrapper.emitted("update:checkbox")).toHaveLength(1);
  });

  it("выбор строки журнала сохраняет тон", async () => {
    const wrapper = mountTable("journal", journalColumns, journalRows());

    await rowByText(wrapper, "Нет связи").trigger("click");
    expect(wrapper.emitted("row-click")).toEqual([["j1"]]);

    await wrapper.setProps({
      rows: journalRows().map((row) => (row.id === "j1" ? { ...row, state: "selected" as const } : row)),
    });

    const danger = rowByText(wrapper, "Нет связи");
    expect(danger.attributes("data-state")).toBe("selected");
    expect(danger.attributes("data-tone")).toBe("danger");
    expect(rowByText(wrapper, "Напряжение").attributes("data-state")).toBeUndefined();
    expect(rowByText(wrapper, "Напряжение").attributes("data-tone")).toBe("warning");
  });
});

describe("DataTable: тон строки", () => {
  it("тон стоит на строке журнала, warning и info не красят текст отдельно", () => {
    const wrapper = mountTable("journal", journalColumns, journalRows());
    const danger = rowByText(wrapper, "Нет связи");
    const warning = rowByText(wrapper, "Напряжение");
    const info = rowByText(wrapper, "Переключение");
    const quiet = rowByText(wrapper, "Команда выполнена");

    expect(danger.attributes("data-tone")).toBe("danger");
    expect(warning.attributes("data-tone")).toBe("warning");
    expect(info.attributes("data-tone")).toBe("info");
    expect(quiet.attributes("data-tone")).toBeUndefined();

    for (const row of [danger, warning, info, quiet]) {
      expect(row.get(".g-table__text").classes()).toContain("g-text-body-m");
      for (const cell of row.findAll("td")) {
        expect(cell.attributes("data-tone")).toBeUndefined();
      }
    }
    expect(warning.get("td[data-kind='status'] .g-status").attributes("data-type")).toBe("warning");
    expect(info.get("td[data-kind='status'] .g-status").attributes("data-type")).toBe("info");
    expect(danger.get("td[data-kind='status']").attributes("data-label")).toBe("false");
    expect(danger.get("td[data-kind='status']").text()).toBe("");
  });

  it("none и пропущенный тон не ставят заливку, шкаф и справочник тон гасят", () => {
    const source = journalRows()[0];
    const omitted = mountTable("journal", journalColumns, [{ id: source.id, cells: source.cells }]);
    expect(rowsOf(omitted)[0].attributes("data-tone")).toBeUndefined();

    const matrix = mountTable("matrix", matrixColumns, matrixRows());
    expect(matrix.find("[data-tone]").exists()).toBe(false);

    const catalog = mountTable("catalog", catalogColumns, catalogRows());
    expect(catalog.find("[data-tone]").exists()).toBe(false);
  });
});

describe("DataTable: StatusType", () => {
  it("пять типов несут иконку слева, neutral оставляет пустой слот", () => {
    const types: StatusType[] = ["success", "warning", "danger", "info", "neutral"];
    const labels = ["Включен", "Ниже нормы", "Авария", "Справка", "Выключен"];
    const columns: TableColumn[] = types.map((type) => ({
      id: type,
      title: labels[types.indexOf(type)],
      header: "plain" as const,
      width: { mode: "flex" as const, minPx: 120 },
      cell: "status" as const,
      statusLabel: true,
    }));
    const wrapper = mountTable("matrix", columns, [{
      id: "signals",
      cells: types.map((type, index) => ({ kind: "status" as const, type, label: labels[index] })),
    }]);
    const marks = wrapper.findAll(".g-status");

    expect(marks.map((mark) => mark.attributes("data-type"))).toEqual(types);
    expect(marks.map((mark) => mark.text())).toEqual(labels);
    expect(wrapper.findAll("td[data-kind='status']").map((cell) => cell.attributes("data-label"))).toEqual([
      "true",
      "true",
      "true",
      "true",
      "true",
    ]);
    expect(marks.map((mark) => mark.findComponent(Icon).exists() ? mark.findComponent(Icon).props("name") : null)).toEqual([
      "status-success",
      "status-warning",
      "status-danger",
      "status-info",
      null,
    ]);
    for (const mark of marks) {
      expect(mark.find(".g-status__icon").exists()).toBe(true);
    }
    expect(marks[4].find(".g-status__icon svg").exists()).toBe(false);
    expect(marks[2].attributes("data-type")).toBe("danger");
  });

  it("журнал оставляет одну иконку и гасит подпись у всех типов", () => {
    const types: StatusType[] = ["success", "warning", "danger", "info", "neutral"];
    const wrapper = mountTable(
      "journal",
      [
        { id: "st", title: "", header: "plain", width: { mode: "fixed", px: 40 }, cell: "status", statusLabel: false },
        { id: "msg", title: "Событие", header: "filter", width: { mode: "flex", minPx: 160 }, cell: "text" },
      ],
      types.map((type) => ({
        id: type,
        tone: type === "neutral" || type === "success" ? "none" as const : type,
        cells: [
          { kind: "status" as const, type, label: "Подпись" },
          { kind: "text" as const, value: `Событие ${type}` },
        ],
      })),
    );

    const rows = rowsOf(wrapper);
    expect(rows).toHaveLength(5);
    for (const [index, row] of rows.entries()) {
      const status = row.get("td[data-kind='status']");
      expect(status.attributes("data-label")).toBe("false");
      expect(status.text()).toBe("");
      expect(status.findAllComponents(Icon)).toHaveLength(types[index] === "neutral" ? 0 : 1);
      expect(status.find(".g-status__icon").exists()).toBe(true);
      expect(row.findAll(".g-status")).toHaveLength(1);
    }
    expect(wrapper.text()).not.toContain("Подпись");
    expect(rows[0].attributes("data-tone")).toBeUndefined();
    expect(rows[1].attributes("data-tone")).toBe("warning");
    expect(rows[2].attributes("data-tone")).toBe("danger");
    expect(rows[3].attributes("data-tone")).toBe("info");
  });
});

describe("DataTable: действия", () => {
  it("карта, правка и удаление шлют id строки и не открывают её", async () => {
    const wrapper = mountTable("catalog", catalogColumns, catalogRows());
    const row = rowByText(wrapper, "ШУНО-01");
    const actions = row.get("td[data-kind='action']");

    expect(buttonLabels(actions)).toEqual(["Показать на карте", "Редактировать", "Удалить"]);
    expect(actions.findAllComponents(Icon).map((icon: { props(): { name: string } }) => icon.props().name)).toEqual(["map", "edit", "trash"]);

    await actions.get("button[aria-label='Показать на карте']").trigger("click");
    await actions.get("button[aria-label='Редактировать']").trigger("click");
    await actions.get("button[aria-label='Удалить']").trigger("click");

    expect(wrapper.emitted("action")).toEqual([
      [{ rowId: "c1", action: "map" }],
      [{ rowId: "c1", action: "edit" }],
      [{ rowId: "c1", action: "trash" }],
    ]);
    expect(wrapper.emitted("row-click")).toBeUndefined();
    expect(wrapper.emitted("update:toggle")).toBeUndefined();
    expect(row.attributes("data-state")).toBeUndefined();
  });

  it("расписание шлёт правку и удаление", async () => {
    const wrapper = mountTable("catalog", scheduleColumns, scheduleRows());
    const row = rowByText(wrapper, "Дополнительное ручное рабочие");

    expect(buttonLabels(row.get("td[data-kind='action']"))).toEqual(["Редактировать", "Удалить"]);
    expect(row.find("button[aria-label='Показать на карте']").exists()).toBe(false);

    await row.get("button[aria-label='Редактировать']").trigger("click");
    expect(wrapper.emitted("action")).toEqual([[{ rowId: "s1", action: "edit" }]]);
    expect(wrapper.emitted("row-click")).toBeUndefined();
  });
});

describe("DataTable: пустая таблица", () => {
  it("пустой грид прячет тело, секцию и итог и показывает заглушку", async () => {
    const columns: TableColumn[] = [
      { id: "name", title: "Название", header: "filter", width: { mode: "flex", minPx: 120 }, cell: "text" },
    ];
    const rows: TableRow[] = [{ id: "g1", cells: [{ kind: "text", value: "ШУ-12" }] }];
    const wrapper = keep(mount(DataGrid, {
      props: {
        title: "Объекты",
        columns,
        rows,
        section: "Участок · Центр",
        total: { label: "Итого", values: ["12"] },
        empty: { title: "Нет данных", supporting: "Измените фильтр или добавьте объект" },
      },
    }));
    const empty = wrapper.get(".g-data-grid__empty");

    expect(wrapper.attributes("data-kind")).toBeUndefined();
    expect(wrapper.get("table").attributes("data-kind")).toBe("matrix");
    expect(wrapper.get(".g-data-grid__title").text()).toBe("Объекты");
    expect(wrapper.get(".g-data-grid__title").classes()).toContain("g-text-label-l");
    expect(empty.get(".g-data-grid__empty-title").text()).toBe("Нет данных");
    expect(empty.get(".g-data-grid__empty-title").classes()).toContain("g-text-label-l");
    expect(empty.get(".g-data-grid__empty-copy").text()).toBe("Измените фильтр или добавьте объект");
    expect(empty.get(".g-data-grid__empty-copy").classes()).toContain("g-text-body-m");
    expect(empty.findComponent(Icon).props("name")).toBe("view-off");
    expect(wrapper.find("tbody tr").exists()).toBe(false);
    expect(wrapper.find("[data-section]").exists()).toBe(false);
    expect(wrapper.find(".g-data-grid__total").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("ШУ-12");
    expect(wrapper.text()).not.toContain("Итого");
    expect(wrapper.get("thead").text()).toContain("Название");
    expect(wrapper.find("[class*='fade']").exists()).toBe(false);

    await wrapper.setProps({ empty: null });
    expect(wrapper.find(".g-data-grid__empty").exists()).toBe(false);
    expect(wrapper.find("[data-section]").text()).toContain("Участок · Центр");
    expect(rowsOf(wrapper).map((row) => row.text())).toEqual(["ШУ-12"]);
    expect(wrapper.get(".g-data-grid__total").text()).toContain("Итого");
    expect(wrapper.get(".g-data-grid__total").text()).toContain("12");
  });

  it("таблица без строк оставляет шапку и не рисует заглушку", () => {
    for (const kind of ["matrix", "journal", "catalog"] as const) {
      const wrapper = mountTable(kind, [
        {
          id: "name",
          title: "Название",
          header: kind === "catalog" ? "plain" : "filter",
          width: { mode: "flex", minPx: 120 },
          cell: "text",
        },
      ], []);
      expect(wrapper.get("table").attributes("data-kind")).toBe(kind);
      expect(wrapper.find("tbody tr").exists()).toBe(false);
      expect(wrapper.find(".g-data-grid__empty").exists()).toBe(false);
      expect(wrapper.get("thead").text()).toContain("Название");
    }
  });
});

describe("DataTable: ширина колонок", () => {
  it("шапка и тело делят один трек fixed, flex и hug", () => {
    const matrix = mountTable("matrix", matrixColumns, matrixRows());
    const journal = mountTable("journal", journalColumns, journalRows());
    const catalog = mountTable("catalog", catalogColumns, catalogRows());
    const schedule = mountTable("catalog", scheduleColumns, scheduleRows());

    expectColumns(matrix, ["40px", "", "", "", "", ""], "640px");
    expectColumns(journal, ["120px", "40px", "", "", "24px"], "504px");
    // Коробка действий: n×24 + (n−1)×4 + 12×2. Трек на 1px шире, рамка внутри border-box.
    expectColumns(catalog, ["", "", "105px"], "265px");
    expectColumns(schedule, ["", "128px", "80px", "", "77px"], "605px");
  });

  it("длинный текст не меняет трек", async () => {
    const columns: TableColumn[] = [
      { id: "box", title: "", header: "plain", width: { mode: "fixed", px: 40 }, cell: "checkbox" },
      { id: "name", title: "Название", header: "plain", width: { mode: "flex", minPx: 80 }, cell: "text" },
    ];
    const wrapper = mountTable("catalog", columns, [{
      id: "r",
      cells: [
        { kind: "checkbox", checked: false },
        { kind: "text", value: "ШУНО" },
      ],
    }]);
    const long = "ШУНО-01 · Проспект Ленина, ".repeat(20);

    expectColumns(wrapper, ["40px", ""], "120px");
    await wrapper.setProps({
      rows: [{
        id: "r",
        cells: [
          { kind: "checkbox", checked: false },
          { kind: "text", value: long },
        ],
      }],
    });
    expectColumns(wrapper, ["40px", ""], "120px");
    expect(wrapper.get(".g-table__text").element.textContent).toBe(long);
  });

  it("скрытая колонка занимает 24 и убирает текст", async () => {
    const column = (hidden: boolean): TableColumn => ({
      id: "extra",
      title: "Доп.",
      header: "filter",
      width: { mode: "fixed", px: 200 },
      cell: "text",
      hidden,
    });
    const rows: TableRow[] = [{ id: "r", cells: [{ kind: "text", value: "Секретная пометка" }] }];
    const wrapper = mountTable("journal", [column(false)], rows);

    expectColumns(wrapper, ["200px"], "200px");
    expect(wrapper.text()).toContain("Секретная пометка");

    await wrapper.setProps({ columns: [column(true)] });
    expectColumns(wrapper, ["24px"], "24px");
    expect(wrapper.get("col").attributes("data-hide")).toBe("");
    expect(wrapper.get("th").attributes("data-hide")).toBe("");
    expect(wrapper.get("td").attributes("data-kind")).toBe("hide");
    expect(wrapper.get("td").text()).toBe("");
    expect(buttonLabels(wrapper.get("th"))).toEqual(["Показать колонку Доп."]);
  });

  it("hug считает видимые иконки по самой широкой строке", async () => {
    const rows = catalogRows();
    const second = rows[1].cells[2];
    if (second.kind !== "action") throw new Error("action");
    second.actions = ["edit"];
    const wrapper = mountTable("catalog", catalogColumns, rows);

    expect(trackWidths(wrapper)[2]).toBe("105px");
    expect(tableMin(wrapper)).toBe("265px");

    const narrower = catalogRows().map((row) => ({
      ...row,
      cells: row.cells.map((cell) => (
        cell.kind === "action" ? { kind: "action" as const, actions: ["edit", "trash"] as ActionId[] } : cell
      )),
    }));
    await wrapper.setProps({ rows: narrower });
    expect(trackWidths(wrapper)[2]).toBe("77px");
    expect(tableMin(wrapper)).toBe("237px");
  });
});
