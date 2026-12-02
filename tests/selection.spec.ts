import { defineComponent, h, ref } from "vue";
import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import Checkbox from "../src/components/Checkbox.vue";
import Radio from "../src/components/Radio.vue";
import SwitcherItems from "../src/components/SwitcherItems.vue";
import ToggleItem from "../src/components/ToggleItem.vue";

const arrows = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"] as const;

function mountCheckbox(props: Record<string, unknown> = {}) {
  return mount(Checkbox, { attachTo: document.body, props });
}

function mountRadio(props: Record<string, unknown> = {}) {
  return mount(Radio, { attachTo: document.body, props });
}

function mountToggle(props: Record<string, unknown> = {}) {
  return mount(ToggleItem, { attachTo: document.body, props });
}

function mountSwitcher(props: Record<string, unknown> = {}) {
  return mount(SwitcherItems, { attachTo: document.body, props: { label: "Секция", ...props } });
}

describe("Checkbox", () => {
  it("переключает выбранное и называет его checkbox", async () => {
    const wrapper = mountCheckbox({ selected: false });
    const button = wrapper.get("button");

    expect(button.attributes("role")).toBe("checkbox");
    expect(button.attributes("aria-checked")).toBe("false");
    expect(button.attributes("aria-checked")).not.toBe("mixed");
    expect(button.text()).toBe("");

    await button.trigger("click");
    expect(wrapper.emitted("update:selected")?.[0]).toEqual([true]);

    await wrapper.setProps({ selected: true });
    expect(button.attributes("aria-checked")).toBe("true");
    expect(wrapper.find(".g-icon").exists()).toBe(true);
    await button.trigger("click");
    expect(wrapper.emitted("update:selected")?.[1]).toEqual([false]);
    wrapper.unmount();
  });

  it("read-only в фокусе и не меняет значение, disabled вне фокуса", async () => {
    const readOnly = mountCheckbox({ selected: true, state: "read-only" });
    const box = readOnly.get("button");
    expect((box.element as HTMLButtonElement).disabled).toBe(false);
    expect(box.attributes("aria-readonly")).toBe("true");
    expect(box.attributes("aria-checked")).toBe("true");
    (box.element as HTMLButtonElement).focus();
    expect(document.activeElement).toBe(box.element);
    await box.trigger("click");
    expect(readOnly.emitted("update:selected")).toBeUndefined();
    readOnly.unmount();

    const disabled = mountCheckbox({ selected: true, state: "disabled" });
    const off = disabled.get("button");
    expect((off.element as HTMLButtonElement).disabled).toBe(true);
    expect(off.attributes("aria-readonly")).toBeUndefined();
    (off.element as HTMLButtonElement).focus();
    expect(document.activeElement).not.toBe(off.element);
    await off.trigger("click");
    expect(disabled.emitted("update:selected")).toBeUndefined();
    disabled.unmount();
  });

  it("hover остаётся отдельным от значения", async () => {
    const wrapper = mountCheckbox({ selected: false, preview: "hover" });
    const button = wrapper.get("button");
    expect(button.attributes("data-preview")).toBe("hover");
    expect(button.attributes("data-state")).toBeUndefined();
    expect((button.element as HTMLButtonElement).disabled).toBe(false);
    await button.trigger("click");
    expect(wrapper.emitted("update:selected")?.[0]).toEqual([true]);
    wrapper.unmount();
  });
});

describe("Radio", () => {
  it("сообщает выбор и не снимает его", async () => {
    const wrapper = mountRadio({ selected: false, size: 24 });
    const button = wrapper.get("button");

    expect(button.attributes("role")).toBe("radio");
    expect(button.attributes("data-size")).toBe("24");
    expect(button.attributes("aria-checked")).toBe("false");
    expect(button.text()).toBe("");

    await button.trigger("click");
    expect(wrapper.emitted("update:selected")?.[0]).toEqual([true]);

    await wrapper.setProps({ selected: true });
    await button.trigger("click");
    expect(wrapper.emitted("update:selected")?.[1]).toEqual([true]);
    expect(wrapper.emitted("update:selected")?.some((payload) => payload[0] === false)).toBe(false);
    wrapper.unmount();
  });

  it("размер по умолчанию 16", () => {
    const wrapper = mountRadio();
    expect(wrapper.get("button").attributes("data-size")).toBe("16");
    wrapper.unmount();
  });

  it("в паре выбран один: второй клик забирает выбор у первого", async () => {
    const picked = ref<"a" | "b">("a");
    const wrapper = mount(defineComponent({
      setup() {
        return () => h("div", [
          h(Radio, { selected: picked.value === "a", "onUpdate:selected": () => { picked.value = "a"; } }),
          h(Radio, { selected: picked.value === "b", "onUpdate:selected": () => { picked.value = "b"; } }),
        ]);
      },
    }));

    const radios = () => wrapper.findAll("[role='radio']");
    expect(radios()[0].attributes("aria-checked")).toBe("true");
    expect(radios()[1].attributes("aria-checked")).toBe("false");

    await radios()[1].trigger("click");
    expect(picked.value).toBe("b");
    expect(radios()[0].attributes("aria-checked")).toBe("false");
    expect(radios()[1].attributes("aria-checked")).toBe("true");
    wrapper.unmount();
  });

  it("атом не переводит выбор стрелками", () => {
    const wrapper = mountRadio({ selected: true });
    const button = wrapper.get("button").element;

    for (const key of arrows) {
      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      button.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(wrapper.emitted("update:selected")).toBeUndefined();
    wrapper.unmount();
  });

  it("read-only в фокусе и не выбирает, disabled вне фокуса", async () => {
    const readOnly = mountRadio({ selected: false, state: "read-only" });
    const box = readOnly.get("button");
    expect((box.element as HTMLButtonElement).disabled).toBe(false);
    expect(box.attributes("aria-readonly")).toBe("true");
    (box.element as HTMLButtonElement).focus();
    expect(document.activeElement).toBe(box.element);
    await box.trigger("click");
    expect(readOnly.emitted("update:selected")).toBeUndefined();
    readOnly.unmount();

    const disabled = mountRadio({ state: "disabled" });
    const off = disabled.get("button");
    expect((off.element as HTMLButtonElement).disabled).toBe(true);
    (off.element as HTMLButtonElement).focus();
    expect(document.activeElement).not.toBe(off.element);
    await off.trigger("click");
    expect(disabled.emitted("update:selected")).toBeUndefined();
    disabled.unmount();
  });
});

describe("Toggle", () => {
  it("это команда-переключатель, не отметка статуса", async () => {
    const wrapper = mountToggle({ on: false });
    const button = wrapper.get("button");

    expect(button.attributes("role")).toBe("switch");
    expect(button.attributes("aria-checked")).toBe("false");
    expect(wrapper.find("[role='status']").exists()).toBe(false);
    expect(button.text()).toBe("");

    await button.trigger("click");
    expect(wrapper.emitted("update:on")?.[0]).toEqual([true]);

    await wrapper.setProps({ on: true });
    expect(button.attributes("aria-checked")).toBe("true");
    await button.trigger("click");
    expect(wrapper.emitted("update:on")?.[1]).toEqual([false]);
    wrapper.unmount();
  });

  it("read-only в фокусе и не командует, disabled вне фокуса", async () => {
    const readOnly = mountToggle({ on: true, state: "read-only" });
    const box = readOnly.get("button");
    expect((box.element as HTMLButtonElement).disabled).toBe(false);
    expect(box.attributes("aria-readonly")).toBe("true");
    expect(box.attributes("aria-checked")).toBe("true");
    (box.element as HTMLButtonElement).focus();
    expect(document.activeElement).toBe(box.element);
    await box.trigger("click");
    expect(readOnly.emitted("update:on")).toBeUndefined();
    readOnly.unmount();

    const disabled = mountToggle({ on: true, state: "disabled" });
    const off = disabled.get("button");
    expect((off.element as HTMLButtonElement).disabled).toBe(true);
    (off.element as HTMLButtonElement).focus();
    expect(document.activeElement).not.toBe(off.element);
    await off.trigger("click");
    expect(disabled.emitted("update:on")).toBeUndefined();
    disabled.unmount();
  });
});

describe("Switcher", () => {
  it("переключает секцию и носит подпись", async () => {
    const wrapper = mountSwitcher({ selected: false });
    const button = wrapper.get("button");

    expect(button.attributes("role")).toBeUndefined();
    expect(button.classes()).toContain("g-text-button-s");
    expect(button.text()).toBe("Секция");
    expect(wrapper.find(".g-icon").exists()).toBe(false);

    await button.trigger("click");
    expect(wrapper.emitted("update:selected")?.[0]).toEqual([true]);

    await wrapper.setProps({ selected: true, icon: true });
    expect(wrapper.find(".g-icon").exists()).toBe(true);
    await button.trigger("click");
    expect(wrapper.emitted("update:selected")?.[1]).toEqual([false]);
    wrapper.unmount();
  });

  it("disabled не переключает секцию", async () => {
    const wrapper = mountSwitcher({ selected: true, state: "disabled" });
    const button = wrapper.get("button");
    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    expect(button.attributes("aria-readonly")).toBeUndefined();
    await button.trigger("click");
    expect(wrapper.emitted("update:selected")).toBeUndefined();
    wrapper.unmount();
  });
});
