import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import Month from "../src/components/Month.vue";
import {
  MONTHS,
  WEEKDAYS,
  dayTime,
  formatDate,
  monthCells,
  parseDate,
  yearWindow,
} from "../src/components/calendar-date";

function datesOf(year: number, month: number): Date[] {
  return monthCells(year, month).filter((cell): cell is Date => cell instanceof Date);
}

describe("calendar-date: разбор и формат", () => {
  it("принимает ДД.ММ.ГГГГ и дополняет короткий год до 2000+", () => {
    const date = parseDate(" 1.5.26 ");
    expect(date).not.toBeNull();
    expect(formatDate(date!)).toBe("01.05.2026");
    expect(formatDate(date!, "short")).toBe("01.05.26");
    expect(formatDate(parseDate("1.1.00")!)).toBe("01.01.2000");
    expect(formatDate(new Date(1999, 11, 31), "short")).toBe("31.12.99");
  });

  it("отклоняет несуществующий день, в том числе 29 февраля невисокосного года", () => {
    expect(parseDate("29.02.2024")).not.toBeNull();
    expect(parseDate("29.02.2000")).not.toBeNull();
    expect(parseDate("29.02.00")).not.toBeNull();
    expect(parseDate("29.02.2023")).toBeNull();
    expect(parseDate("29.02.1900")).toBeNull();
    expect(parseDate("29.02.01")).toBeNull();
    expect(parseDate("31.04.2026")).toBeNull();
    expect(parseDate("31.01.2026")).not.toBeNull();
    expect(parseDate("32.01.2026")).toBeNull();
    expect(parseDate("00.01.2026")).toBeNull();
    expect(parseDate("01.00.2026")).toBeNull();
    expect(parseDate("01.13.2026")).toBeNull();
    expect(parseDate("")).toBeNull();
    expect(parseDate("2026-05-01")).toBeNull();
  });
});

describe("calendar-date: месяц и неделя", () => {
  it("неделя начинается с понедельника", () => {
    expect(WEEKDAYS).toEqual(["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]);
    expect(MONTHS).toHaveLength(12);

    const monday = monthCells(2024, 0);
    expect(monday[0]?.getDate()).toBe(1);
    expect(datesOf(2024, 0)).toHaveLength(31);

    const sunday = monthCells(2023, 0);
    expect(sunday.slice(0, 6)).toEqual([null, null, null, null, null, null]);
    expect(sunday[6]?.getDate()).toBe(1);
  });

  it("февраль високосного года длиннее, пустые клетки только по краям", () => {
    const leap = monthCells(2024, 1);
    expect(leap.slice(0, 3)).toEqual([null, null, null]);
    const leapDates = datesOf(2024, 1);
    expect(leapDates).toHaveLength(29);
    expect(leapDates[leapDates.length - 1]?.getDate()).toBe(29);
    expect(datesOf(1900, 1)).toHaveLength(28);
    expect(datesOf(2000, 1)).toHaveLength(29);

    for (const cell of leap) {
      if (cell) expect(cell.getMonth()).toBe(1);
    }
    expect(leap.length % 7).toBe(0);
    expect(leap[leap.length - 1]).toBeNull();
  });

  it("окно лет — двенадцать лет от года−10 до года+1", () => {
    expect(yearWindow(2026)).toEqual([
      2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027,
    ]);
  });
});

describe("calendar-date: день и диапазон", () => {
  it("время суток и переход суток не сдвигают календарный день", () => {
    const late = new Date(2026, 2, 29, 23, 30);
    expect(formatDate(late)).toBe("29.03.2026");
    expect(dayTime(late)).toBe(dayTime(new Date(2026, 2, 29)));
    expect(dayTime(late)).toBeLessThan(dayTime(new Date(2026, 2, 30, 0, 30)));

    for (let month = 0; month < 12; month += 1) {
      const days = new Date(2026, month + 1, 0).getDate();
      for (let day = 1; day < days; day += 1) {
        const hours = (dayTime(new Date(2026, month, day + 1)) - dayTime(new Date(2026, month, day))) / 3_600_000;
        expect([23, 24, 25]).toContain(hours);
      }
    }
  });

  it("в диапазоне конец входит, начало отмечено отдельно, часы не влияют", () => {
    const wrapper = mount(Month, {
      props: {
        year: 2026,
        month: 4,
        today: new Date(2026, 4, 11, 23),
        rangeStart: new Date(2026, 4, 10, 22),
        rangeEnd: new Date(2026, 4, 12, 1),
      },
    });
    const day = (label: string) => wrapper.findAll("button.g-day").find((cell) => cell.text() === label);

    const start = day("10")!;
    const mid = day("11")!;
    const end = day("12")!;
    const before = day("9")!;
    const after = day("13")!;

    expect(start.attributes("data-preview")).toBe("pressed");
    expect(start.attributes("data-type")).toBe("default");
    expect(mid.attributes("data-type")).toBe("range");
    expect(mid.attributes("aria-current")).toBeUndefined();
    expect(end.attributes("data-type")).toBe("range");
    expect(end.attributes("data-preview")).toBe("pressed");
    expect(before.attributes("data-type")).toBe("default");
    expect(before.attributes("data-preview")).toBeUndefined();
    expect(after.attributes("data-type")).toBe("default");
  });

  it("один день и перевёрнутые края не закрашивают промежуток", () => {
    const single = mount(Month, {
      props: {
        year: 2026,
        month: 4,
        rangeStart: new Date(2026, 4, 10, 8),
        rangeEnd: new Date(2026, 4, 10, 20),
      },
    });
    const tenth = single.findAll("button.g-day").find((cell) => cell.text() === "10")!;
    expect(tenth.attributes("data-preview")).toBe("pressed");
    expect(single.findAll("button.g-day").some((cell) => cell.attributes("data-type") === "range")).toBe(false);

    const inverted = mount(Month, {
      props: {
        year: 2026,
        month: 4,
        rangeStart: new Date(2026, 4, 12),
        rangeEnd: new Date(2026, 4, 10),
      },
    });
    expect(inverted.findAll("button.g-day").some((cell) => cell.attributes("data-type") === "range")).toBe(false);
    const edges = inverted.findAll("button.g-day").filter((cell) => cell.attributes("data-preview") === "pressed");
    expect(edges.map((cell) => cell.text()).sort()).toEqual(["10", "12"]);
  });
});
