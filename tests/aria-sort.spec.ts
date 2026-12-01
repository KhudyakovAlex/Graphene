import { afterEach, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { axe } from "vitest-axe";
import DataTable, { type TableColumn, type TableRow } from "../src/components/DataTable.vue";

const opened: VueWrapper[] = [];

function track<T extends VueWrapper>(wrapper: T): T {
  opened.push(wrapper);
  return wrapper;
}

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
  document.body.innerHTML = "";
});

function column(patch: Partial<TableColumn> & Pick<TableColumn, "id" | "title">): TableColumn {
  return {
    header: "filter",
    width: { mode: "flex", minPx: 120 },
    cell: "text",
    ...patch,
  };
}

function row(id: string, values: string[]): TableRow {
  return { id, cells: values.map((value) => ({ kind: "text", value })) };
}

function mountTable(columns: TableColumn[], rows: TableRow[], kind: "matrix" | "journal" | "catalog" = "journal") {
  return track(mount(DataTable, { props: { kind, columns, rows }, attachTo: document.body }));
}

function sortOf(wrapper: VueWrapper, title: string): string | null {
  const header = wrapper.findAll("th").find((th) => th.text().includes(title));
  if (!header) throw new Error(`Нет колонки «${title}»`);
  return header.attributes("aria-sort") ?? null;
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

describe("DataTable: aria-sort", () => {
  it("ставит none на сортируемую колонку без направления", () => {
    const wrapper = mountTable(
      [column({ id: "name", title: "Название" })],
      [row("r1", ["ШУНО-01"])],
    );
    expect(sortOf(wrapper, "Название")).toBe("none");
  });

  it("отражает asc и desc и обновляется вместе с колонкой", async () => {
    const name = column({ id: "name", title: "Название", sort: "asc" });
    const wrapper = mountTable([name], [row("r1", ["ШУНО-01"])]);
    expect(sortOf(wrapper, "Название")).toBe("ascending");

    await wrapper.setProps({
      columns: [column({ id: "name", title: "Название", sort: "desc" })],
    });
    expect(sortOf(wrapper, "Название")).toBe("descending");
  });

  it("держит направление у каждой сортируемой колонки отдельно", () => {
    const wrapper = mountTable(
      [
        column({ id: "time", title: "Время", sort: "desc" }),
        column({ id: "msg", title: "Событие", sort: "asc" }),
        column({ id: "extra", title: "Доп." }),
      ],
      [row("r1", ["06.02.26", "Нет связи", "ШУНО-02"])],
    );
    expect(sortOf(wrapper, "Время")).toBe("descending");
    expect(sortOf(wrapper, "Событие")).toBe("ascending");
    expect(sortOf(wrapper, "Доп.")).toBe("none");
  });

  it("не ставит aria-sort на plain и на журнал «№», даже если sort задан", () => {
    const wrapper = mountTable(
      [
        column({ id: "num", title: "№", settings: false, sort: "asc", width: { mode: "fixed", px: 120 } }),
        column({ id: "st", title: "Статус", header: "plain", width: { mode: "fixed", px: 40 }, cell: "status" }),
        column({ id: "name", title: "Название", header: "plain" }),
      ],
      [row("r1", ["125", "авария", "ШУНО-01"])],
      "catalog",
    );
    for (const header of wrapper.findAll("th")) {
      expect(header.attributes("aria-sort")).toBeUndefined();
    }
  });

  it("оставляет aria-sort у скрытой сортируемой колонки", () => {
    const wrapper = mountTable(
      [column({ id: "extra", title: "Доп.", sort: "desc", hidden: true, width: { mode: "fixed", px: 140 } })],
      [row("r1", ["ШУНО-02"])],
    );
    const header = wrapper.get("th");
    expect(header.attributes("aria-sort")).toBe("descending");
    expect(header.attributes("data-hide")).toBe("");
  });

  it("не даёт нарушений axe на сортируемой шапке", async () => {
    const wrapper = mountTable(
      [
        column({ id: "time", title: "Время", sort: "desc" }),
        column({ id: "msg", title: "Событие" }),
      ],
      [row("r1", ["06.02.26", "Нет связи"])],
    );
    await expectClean(wrapper.get("table").element);
  });
});
