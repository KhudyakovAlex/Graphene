import { describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { axe } from "vitest-axe";
import Button from "../src/components/Button.vue";
import { componentRules, readComponentsCss } from "./css-rules";
import { mountVariants } from "./mount-variants";

function mountButton(props: Record<string, unknown> = {}, slots?: { default: string }) {
  return mount(Button, { props, slots });
}

describe("Button: кто принимает действие", () => {
  it("без state остаётся живой кнопкой", async () => {
    const onClick = vi.fn();
    const wrapper = mount(Button, {
      attrs: { onClick },
      slots: { default: "Сохранить" },
    });
    const button = wrapper.get("button");

    expect(button.attributes("type")).toBe("button");
    expect(button.attributes("data-state")).toBeUndefined();
    expect(button.attributes("disabled")).toBeUndefined();
    expect(button.attributes("aria-busy")).toBeUndefined();
    expect(button.text()).toBe("Сохранить");

    await button.trigger("click");
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("disabled глушит кнопку и не ставит aria-busy", async () => {
    const onClick = vi.fn();
    const wrapper = mount(Button, {
      props: { state: "disabled" },
      attrs: { onClick },
      slots: { default: "Сохранить" },
    });
    const button = wrapper.get("button");

    expect(button.attributes("data-state")).toBe("disabled");
    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    expect(button.attributes("aria-busy")).toBeUndefined();
    expect(wrapper.find(".g-icon--spin").exists()).toBe(false);

    await button.trigger("click");
    expect(onClick).not.toHaveBeenCalled();
  });

  it("loading глушит кнопку, оставляет подпись и показывает только спиннер", () => {
    const wrapper = mountButton({ state: "loading" }, { default: "Сохранить" });
    const button = wrapper.get("button");

    expect(button.attributes("data-state")).toBe("loading");
    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    expect(button.attributes("aria-busy")).toBe("true");
    expect(wrapper.findAll(".g-icon")).toHaveLength(1);
    expect(wrapper.find(".g-icon--spin").exists()).toBe(true);
    expect(wrapper.get("span").classes()).toContain("g-button__label");
    expect(wrapper.get("span").text()).toBe("Сохранить");
  });

  mountVariants(
    Button,
    (["hover", "pressed", "focus"] as const).map((preview) => ({
      name: `${preview} остаётся доступной`,
      props: { preview },
      slots: { default: "Сохранить" },
    })),
    (wrapper, variant) => {
      const button = wrapper.get("button");
      expect(button.attributes("data-state")).toBeUndefined();
      expect(button.attributes("data-preview")).toBe(variant.props?.preview);
      expect((button.element as HTMLButtonElement).disabled).toBe(false);
      expect(button.attributes("aria-busy")).toBeUndefined();
    },
  );

  mountVariants(
    Button,
    (["arrow", "windows"] as const).map((family) => ({
      name: `у ${family} нет loading`,
      props: { family, size: "s", state: "loading" },
    })),
    (wrapper) => {
      const button = wrapper.get("button");

      expect(button.attributes("data-state")).toBeUndefined();
      expect((button.element as HTMLButtonElement).disabled).toBe(false);
      expect(button.attributes("aria-busy")).toBeUndefined();
      expect(wrapper.find(".g-icon--spin").exists()).toBe(false);
      expect(wrapper.find(".g-icon").exists()).toBe(true);
    },
  );

  it("стрелка размера m предупреждает: в файле только s и l", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    mountButton({ family: "arrow", size: "m" });
    expect(warn.mock.calls.some((call) => String(call[0]).includes('family="arrow"'))).toBe(true);
    warn.mockRestore();
  });
});

describe("Button: axe", () => {
  async function expectClean(element: Element) {
    const results = await axe(element, {
      rules: {
        "color-contrast": { enabled: false },
        region: { enabled: false },
      },
    });
    expect(results).toHaveNoViolations();
  }

  it("текстовая кнопка имеет имя", async () => {
    await expectClean(mountButton({}, { default: "Сохранить" }).element);
  });

  it("disabled объявлен нативно и сохраняет имя", async () => {
    await expectClean(mountButton({ state: "disabled" }, { default: "Сохранить" }).element);
  });

  it("иконка без текста получает имя от aria-label", async () => {
    await expectClean(mount(Button, { attrs: { "aria-label": "Карта" }, props: { family: "icon" } }).element);
  });
});

describe("Button: рамка focus", () => {
  it("рамка отдельно от заливки", () => {
    const ring = componentRules(readComponentsCss(), ".g-button").find(
      (rule) => rule.selector === '.g-button:not([data-preview]):not([data-state="disabled"]):not([data-state="loading"]):not([data-state="read-only"]):focus-visible:not(:disabled)' && rule.body.includes("outline:"),
    );
    expect(ring?.body).toContain("outline-offset: 1px");
    expect(ring?.body).not.toMatch(/background\s*:/);
  });
});
