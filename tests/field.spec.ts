import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import Field from "../src/components/Field.vue";

const kinds = ["text", "text-leftlabel", "textarea", "select"] as const;

function mountField(props: Record<string, unknown> = {}) {
  return mount(Field, { attachTo: document.body, props });
}

describe("Field: значение", () => {
  it.each(["text", "text-leftlabel"] as const)("%s отдаёт ввод", async (kind) => {
    const wrapper = mountField({ kind, label: "Имя", modelValue: "" });
    await wrapper.get("input").setValue("Альфа");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["Альфа"]);
    wrapper.unmount();
  });

  it("textarea отдаёт ввод", async () => {
    const wrapper = mountField({ kind: "textarea", label: "Описание", modelValue: "" });
    await wrapper.get("textarea").setValue("Две строки");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["Две строки"]);
    wrapper.unmount();
  });

  it("select отдаёт выбранный пункт и закрывает список", async () => {
    const wrapper = mountField({
      kind: "select",
      label: "Участок",
      modelValue: "",
      options: ["Альфа", "Бета"],
    });
    await wrapper.get("button").trigger("click");
    expect(wrapper.find("[role='listbox']").exists()).toBe(true);
    await wrapper.findAll("[role='option']").find((option) => option.text() === "Бета")!.trigger("click");
    expect(wrapper.emitted("update:modelValue")?.[0]).toEqual(["Бета"]);
    expect(wrapper.find("[role='listbox']").exists()).toBe(false);
    wrapper.unmount();
  });
});

describe("Field: read-only и disabled", () => {
  it("read-only остаётся в фокусе и не меняет значение", async () => {
    const wrapper = mountField({ label: "Имя", modelValue: "Альфа", state: "read-only" });
    const input = wrapper.get("input").element as HTMLInputElement;

    expect(input.readOnly).toBe(true);
    expect(input.disabled).toBe(false);
    input.focus();
    expect(document.activeElement).toBe(input);

    input.value = "Бета";
    await wrapper.get("input").trigger("input");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(input.value).toBe("Альфа");
    wrapper.unmount();
  });

  it("disabled выключен и не принимает ввод", () => {
    const wrapper = mountField({ label: "Имя", modelValue: "Альфа", state: "disabled" });
    const input = wrapper.get("input").element as HTMLInputElement;

    expect(input.disabled).toBe(true);
    expect(input.readOnly).toBe(false);
    input.focus();
    expect(document.activeElement).not.toBe(input);

    input.value = "Бета";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(input.value).toBe("Альфа");
    wrapper.unmount();
  });

  it("read-only select фокусируется и не открывается", async () => {
    const wrapper = mountField({
      kind: "select",
      label: "Участок",
      modelValue: "Альфа",
      state: "read-only",
      options: ["Альфа", "Бета"],
    });
    const button = wrapper.get("button");

    expect((button.element as HTMLButtonElement).disabled).toBe(false);
    (button.element as HTMLButtonElement).focus();
    expect(document.activeElement).toBe(button.element);

    await button.trigger("click");
    await button.trigger("keydown", { key: "ArrowDown" });
    expect(wrapper.find("[role='listbox']").exists()).toBe(false);
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    wrapper.unmount();
  });

  it("disabled select не открывается", async () => {
    const wrapper = mountField({
      kind: "select",
      label: "Участок",
      state: "disabled",
      options: ["Альфа"],
    });
    const button = wrapper.get("button");
    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    await button.trigger("click");
    expect(wrapper.find("[role='listbox']").exists()).toBe(false);
    wrapper.unmount();
  });
});

describe("Field: ошибка, подпись и виды", () => {
  it("ошибка с фокусом связывает helper и не склеивает состояние", () => {
    const wrapper = mountField({
      label: "Дата",
      helper: "Нужна дата",
      required: true,
      state: "error",
      preview: "focus",
    });
    const input = wrapper.get("input");
    const helper = wrapper.get(".g-field__helper");

    expect(wrapper.attributes("data-state")).toBe("error");
    expect(wrapper.attributes("data-preview")).toBe("focus");
    expect(input.attributes("aria-invalid")).toBe("true");
    expect(input.attributes("aria-describedby")).toBe(helper.attributes("id"));
    expect(input.attributes("aria-required")).toBe("true");
    expect(helper.text()).toBe("Нужна дата");
    expect(wrapper.get(".g-field__required").text()).toBe("*");
    wrapper.unmount();
  });

  it("без helper нет aria-describedby", () => {
    const wrapper = mountField({ label: "Дата", state: "error" });
    expect(wrapper.get("input").attributes("aria-invalid")).toBe("true");
    expect(wrapper.get("input").attributes("aria-describedby")).toBeUndefined();
    wrapper.unmount();
  });

  it.each(["text", "text-leftlabel", "textarea"] as const)("%s связан с подписью вложением", (kind) => {
    const wrapper = mountField({ kind, label: "Имя" });
    const control = kind === "textarea" ? wrapper.get("textarea").element : wrapper.get("input").element;
    expect(wrapper.element.tagName).toBe("LABEL");
    expect(wrapper.attributes("data-kind")).toBe(kind);
    expect(control.closest("label")).toBe(wrapper.element);
    expect(wrapper.get(".g-field__label-text").text()).toBe("Имя");
    wrapper.unmount();
  });

  it("select называет кнопку подписью", () => {
    const wrapper = mountField({ kind: "select", label: "Участок", options: ["Альфа"] });
    const button = wrapper.get("button");
    expect(wrapper.element.tagName).toBe("DIV");
    expect(button.attributes("aria-labelledby")).toBe(wrapper.get(".g-field__label").attributes("id"));
    expect(button.attributes("aria-haspopup")).toBe("listbox");
    wrapper.unmount();
  });

  it("имя экрана не берёт подпись, helper и required", () => {
    const wrapper = mountField({
      kind: "screen-name",
      label: "Экран",
      helper: "Скрыто",
      required: true,
      placeholder: "Имя",
    });
    const input = wrapper.get("input");
    expect(wrapper.find(".g-field__label").exists()).toBe(false);
    expect(wrapper.find(".g-field__helper").exists()).toBe(false);
    expect(input.attributes("aria-required")).toBeUndefined();
    expect(input.attributes("aria-describedby")).toBeUndefined();
    expect(input.attributes("aria-labelledby")).toBeUndefined();
    wrapper.unmount();
  });

  it("все четыре вида поля присутствуют", () => {
    for (const kind of kinds) {
      const wrapper = mountField({ kind, label: "Поле", options: ["Альфа"] });
      expect(wrapper.attributes("data-kind")).toBe(kind);
      wrapper.unmount();
    }
  });
});
