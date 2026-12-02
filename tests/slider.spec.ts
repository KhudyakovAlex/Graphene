import { describe, expect, it } from "vitest";
import { mount } from "@vue/test-utils";
import Slider from "../src/components/Slider.vue";

const keys = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"];

function mountSlider(props: Record<string, unknown> = {}) {
  return mount(Slider, {
    props: { modelValue: 4, min: 0, max: 10, step: 2, ariaLabel: "Громкость", ...props },
  });
}

function inputOf(wrapper: ReturnType<typeof mountSlider>) {
  return wrapper.get("input").element as HTMLInputElement;
}

function lastValue(wrapper: ReturnType<typeof mountSlider>) {
  const events = wrapper.emitted("update:modelValue");
  return events?.[events.length - 1];
}

describe("Slider: границы и шаг", () => {
  it("контрол — range с min, max, step и доступным значением", () => {
    const wrapper = mountSlider();
    const input = inputOf(wrapper);

    expect(input.type).toBe("range");
    expect(input.min).toBe("0");
    expect(input.max).toBe("10");
    expect(input.step).toBe("2");
    expect(input.value).toBe("4");
    expect(input.getAttribute("aria-label")).toBe("Громкость");
    expect(input.getAttribute("aria-orientation")).toBe("horizontal");
    expect(wrapper.get(".g-slider__thumb").attributes("style")).toContain("--g-slider-pos: 40");
  });

  it("значение вне отрезка держит бегунок на краю", () => {
    const high = mountSlider({ modelValue: 50 });
    expect(high.get(".g-slider__thumb").attributes("style")).toContain("--g-slider-pos: 100");
    const low = mountSlider({ modelValue: -5 });
    expect(low.get(".g-slider__thumb").attributes("style")).toContain("--g-slider-pos: 0");
  });

  it("шаг, края и крупный шаг уходят в значение", async () => {
    const wrapper = mountSlider({ modelValue: 4, step: 1 });
    const input = inputOf(wrapper);

    input.stepUp();
    await wrapper.get("input").trigger("input");
    expect(lastValue(wrapper)).toEqual([5]);

    input.stepDown();
    await wrapper.get("input").trigger("input");
    expect(lastValue(wrapper)).toEqual([4]);

    input.stepUp(10);
    await wrapper.get("input").trigger("input");
    expect(lastValue(wrapper)).toEqual([10]);

    input.value = input.min;
    await wrapper.get("input").trigger("input");
    expect(lastValue(wrapper)).toEqual([0]);

    input.value = input.max;
    await wrapper.get("input").trigger("input");
    expect(lastValue(wrapper)).toEqual([10]);
  });

  it("не перехватывает клавиши нативного range", () => {
    const wrapper = mountSlider();
    const input = inputOf(wrapper);

    for (const key of keys) {
      const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
      input.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
  });

  it("вертикальный слайдер называет ось", () => {
    const input = inputOf(mountSlider({ orientation: "vertical" }));
    expect(input.getAttribute("aria-orientation")).toBe("vertical");
  });
});

describe("Slider: read-only и disabled", () => {
  it("read-only не disabled и не двигает значение", async () => {
    const wrapper = mountSlider({ readOnly: true });
    const input = inputOf(wrapper);

    expect(input.disabled).toBe(false);
    expect(input.getAttribute("aria-readonly")).toBe("true");
    expect(wrapper.attributes("data-readonly")).toBe("");
    expect(wrapper.attributes("data-disabled")).toBeUndefined();

    input.value = "8";
    await wrapper.get("input").trigger("input");
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(input.value).toBe("4");
  });

  it("disabled глушит контрол и побеждает read-only", () => {
    const wrapper = mountSlider({ disabled: true, readOnly: true });
    const input = inputOf(wrapper);

    expect(input.disabled).toBe(true);
    expect(input.getAttribute("aria-readonly")).toBeNull();
    expect(wrapper.attributes("data-disabled")).toBe("");
    expect(wrapper.attributes("data-readonly")).toBeUndefined();

    input.value = "8";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(wrapper.emitted("update:modelValue")).toBeUndefined();
    expect(input.value).toBe("4");
  });
});
