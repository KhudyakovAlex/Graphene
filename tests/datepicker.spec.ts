import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import DatePicker from "../src/components/DatePicker.vue";
import DayCell from "../src/components/DayCell.vue";
import { formatDate } from "../src/components/calendar-date";

function mountPicker(props: Record<string, unknown> = {}) {
  return mount(DatePicker, {
    props: {
      label: "Дата",
      modelValue: "14.05.2026",
      today: "11.05.2026",
      open: true,
      ...props,
    },
  });
}

type Picker = ReturnType<typeof mountPicker>;

function day(wrapper: Picker, label: string) {
  const cell = wrapper.findAll("button.g-day").find((item) => item.text() === label);
  if (!cell) throw new Error(`день ${label} не найден`);
  return cell;
}

function caption(wrapper: Picker) {
  return wrapper.get(".g-month-box__caption").text();
}

function fieldValue(wrapper: Picker) {
  return (wrapper.get("input").element as HTMLInputElement).value;
}

function buttonByText(wrapper: Picker, text: string) {
  const button = wrapper.findAll("button").find((item) => item.text() === text);
  if (!button) throw new Error(text);
  return button;
}

describe("DatePicker: выбор дня", () => {
  it("клик по дню пишет черновик и отмечает клетку", async () => {
    const wrapper = mountPicker();

    expect(wrapper.get("input").attributes("placeholder")).toBe("ДД.ММ.ГГГГ");
    expect(fieldValue(wrapper)).toBe("14.05.2026");
    expect(caption(wrapper)).toBe("Май 2026");
    expect(day(wrapper, "14").attributes("aria-selected")).toBe("true");
    expect(day(wrapper, "14").attributes("data-preview")).toBe("pressed");
    expect(day(wrapper, "11").attributes("aria-current")).toBe("date");
    expect(day(wrapper, "11").attributes("aria-selected")).toBe("false");

    await day(wrapper, "20").trigger("click");

    expect(fieldValue(wrapper)).toBe("20.05.2026");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.emitted("apply")).toBeUndefined();
    expect(caption(wrapper)).toBe("Май 2026");
    expect(wrapper.find(".g-picker__panel").exists()).toBe(true);
    expect(day(wrapper, "20").attributes("aria-selected")).toBe("true");
    expect(day(wrapper, "20").attributes("data-preview")).toBe("pressed");
    expect(day(wrapper, "14").attributes("aria-selected")).toBe("false");
    expect(day(wrapper, "14").attributes("data-preview")).toBeUndefined();
  });

  it("«Отменить» возвращает дату и просит закрыть панель", async () => {
    const wrapper = mountPicker();
    await day(wrapper, "20").trigger("click");
    await buttonByText(wrapper, "Отменить").trigger("click");

    expect(fieldValue(wrapper)).toBe("14.05.2026");
    expect(day(wrapper, "14").attributes("aria-selected")).toBe("true");
    expect(day(wrapper, "20").attributes("aria-selected")).toBe("false");
    expect(wrapper.emitted("cancel")).toEqual([[]]);
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(wrapper.emitted("apply")).toBeUndefined();
  });

  it("«Применить» отдаёт выбранный день и просит закрыть панель", async () => {
    const wrapper = mountPicker();
    await day(wrapper, "20").trigger("click");
    await buttonByText(wrapper, "Применить").trigger("click");

    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["20.05.2026"]);
    expect(wrapper.emitted("apply")?.[0]).toEqual(["20.05.2026"]);
    expect(wrapper.emitted("update:open")?.[0]).toEqual([false]);
    expect(wrapper.emitted("cancel")).toBeUndefined();
  });

  it("disabled и read-only не открывают дни", async () => {
    const disabled = mountPicker({ disabled: true, open: true });
    expect(disabled.find("button.g-day").exists()).toBe(false);
    expect((disabled.get("input").element as HTMLInputElement).disabled).toBe(true);
    const trigger = disabled.get("[aria-label='Календарь']");
    expect((trigger.element as HTMLButtonElement).disabled).toBe(true);
    expect(trigger.attributes("aria-expanded")).toBe("false");
    await trigger.trigger("click");
    expect(disabled.emitted("update:open")).toBeUndefined();

    const readOnly = mountPicker({ readOnly: true, open: true });
    expect(readOnly.find("button.g-day").exists()).toBe(false);
    const input = readOnly.get("input").element as HTMLInputElement;
    expect(input.readOnly).toBe(true);
    expect(input.disabled).toBe(false);
    expect(input.value).toBe("14.05.2026");
    const calendar = readOnly.get("[aria-label='Календарь']");
    expect((calendar.element as HTMLButtonElement).disabled).toBe(true);
    expect(calendar.attributes("aria-expanded")).toBe("false");
  });
});

describe("DatePicker: месяц", () => {
  it("«Вперёд» и «Назад» перелистывают месяц, выбранный день остаётся", async () => {
    const wrapper = mountPicker();

    await wrapper.get("[aria-label='Вперёд']").trigger("click");
    expect(caption(wrapper)).toBe("Июнь 2026");
    expect(day(wrapper, "1").attributes("aria-label")).toBe("01.06.2026");
    expect(wrapper.findAll("button.g-day").some((cell) => cell.attributes("aria-selected") === "true")).toBe(false);
    expect(fieldValue(wrapper)).toBe("14.05.2026");

    await wrapper.get("[aria-label='Назад']").trigger("click");
    expect(caption(wrapper)).toBe("Май 2026");
    expect(day(wrapper, "14").attributes("aria-selected")).toBe("true");
    expect(day(wrapper, "14").attributes("aria-label")).toBe("14.05.2026");
  });

  it("через январь и декабрь меняется год", async () => {
    const january = mountPicker({ modelValue: "15.01.2026", today: "11.01.2026" });
    expect(caption(january)).toBe("Январь 2026");

    await january.get("[aria-label='Назад']").trigger("click");
    expect(caption(january)).toBe("Декабрь 2025");
    expect(day(january, "15").attributes("aria-label")).toBe("15.12.2025");
    expect(day(january, "15").attributes("aria-selected")).toBe("false");

    await january.get("[aria-label='Вперёд']").trigger("click");
    expect(caption(january)).toBe("Январь 2026");
    expect(day(january, "15").attributes("aria-selected")).toBe("true");

    const december = mountPicker({ modelValue: "31.12.2026", today: "01.12.2026" });
    await december.get("[aria-label='Вперёд']").trigger("click");
    expect(caption(december)).toBe("Январь 2027");
    expect(day(december, "31").attributes("aria-label")).toBe("31.01.2027");
    expect(day(december, "31").attributes("aria-selected")).toBe("false");
  });
});

describe("DayCell", () => {
  it("в сетке называется датой ДД.ММ.ГГГГ", () => {
    const wrapper = mountPicker();
    const cells = wrapper.findAll("button.g-day");

    expect(cells).toHaveLength(31);
    for (const cell of cells) {
      expect(cell.attributes("aria-label")).toBe(formatDate(new Date(2026, 4, Number(cell.text()))));
    }
    expect(wrapper.get(".g-day-empty").attributes("aria-label")).toBeUndefined();
  });

  it("disabled не выбирается и сохраняет имя", async () => {
    const picked = ref("");
    const wrapper = mount(
      defineComponent({
        setup() {
          return () =>
            h("div", [
              h(DayCell, {
                label: "14",
                disabled: true,
                type: "today",
                "aria-label": "14.05.2026",
                onClick: () => {
                  picked.value = "14.05.2026";
                },
              }),
              h(DayCell, {
                label: "15",
                "aria-label": "15.05.2026",
                onClick: () => {
                  picked.value = "15.05.2026";
                },
              }),
            ]);
        },
      }),
      { attachTo: document.body },
    );

    const [off, on] = wrapper.findAll("button.g-day");
    expect(off.attributes("aria-label")).toBe("14.05.2026");
    expect(off.attributes("data-state")).toBe("disabled");
    expect(off.attributes("data-type")).toBe("today");
    expect((off.element as HTMLButtonElement).disabled).toBe(true);

    (off.element as HTMLButtonElement).focus();
    expect(document.activeElement).not.toBe(off.element);

    await off.trigger("pointerdown");
    expect(off.classes()).toContain("g-text-body-m");
    expect(off.classes()).not.toContain("g-text-label-m");
    await off.trigger("click");
    expect(picked.value).toBe("");

    await on.trigger("click");
    expect(picked.value).toBe("15.05.2026");
    wrapper.unmount();
  });
});
