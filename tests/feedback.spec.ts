import { afterEach, describe, expect, it } from "vitest";
import { defineComponent, h, ref } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import Banner from "../src/components/Banner.vue";
import EventCard from "../src/components/EventCard.vue";
import Icon from "../src/components/Icon.vue";
import Notification from "../src/components/Notification.vue";

const tones = ["info", "success", "warning", "danger"] as const;
type Tone = (typeof tones)[number];
const closableTones = ["info", "success", "warning"] as const;

const opened: VueWrapper[] = [];

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
});

function track<T extends VueWrapper>(wrapper: T): T {
  opened.push(wrapper);
  return wrapper;
}

function iconNames(wrapper: VueWrapper) {
  return wrapper.findAllComponents(Icon).map((icon) => icon.props("name"));
}

function textLines(wrapper: VueWrapper) {
  return wrapper.findAll(".g-feedback__text p").map((line) => line.text());
}

function mountBanner(props: { tone: Tone; message: string; close?: boolean }) {
  return track(mount(Banner, { props }));
}

function mountToast(props: {
  tone: Tone;
  message: string;
  close?: boolean;
  density?: "default" | "compact";
}) {
  return track(mount(Notification, { props }));
}

function mountPage(
  kind: "banner" | "notification",
  props: { tone: Tone; message: string; close?: boolean; density?: "default" | "compact" },
) {
  const visible = ref(true);
  return track(mount(defineComponent({
    setup() {
      return () => {
        if (!visible.value) return h("div", [h("p", { class: "dismissed" }, "снято")]);
        const onClose = () => { visible.value = false; };
        const node = kind === "banner"
          ? h(Banner, { tone: props.tone, message: props.message, close: props.close, onClose })
          : h(Notification, {
              tone: props.tone,
              message: props.message,
              close: props.close,
              density: props.density,
              onClose,
            });
        return h("div", [node]);
      };
    },
  })));
}

function mountEvent(props: { state?: "default" | "error" } = {}) {
  return track(mount(EventCard, {
    props: {
      name: "Нет связи с ДКУ 02-90-001 УХЛ1",
      date: "25.01.2026",
      time: "09:25:10",
      ...props,
    },
  }));
}

describe("Banner", () => {
  it("close: false не закрывает страницу", async () => {
    const implicit = mountBanner({ tone: "info", message: "Плановые работы" });
    expect(implicit.props("close")).toBe(false);
    expect(implicit.find("button").exists()).toBe(false);

    for (const tone of tones) {
      const banner = mountBanner({
        tone,
        message: "Плановые работы\n02:00–04:00",
        close: false,
      });
      const root = banner.get(".g-feedback");

      expect(root.attributes("data-kind")).toBe("banner");
      expect(root.attributes("data-tone")).toBe(tone);
      expect(root.attributes("data-density")).toBeUndefined();
      expect(root.attributes("role")).toBeUndefined();
      expect(banner.find("button").exists()).toBe(false);
      expect(banner.find("article").exists()).toBe(false);
      expect(iconNames(banner)).toEqual([`status-${tone}`]);
      expect(textLines(banner)).toEqual(["Плановые работы", "02:00–04:00"]);
      for (const line of banner.findAll(".g-feedback__text p")) {
        expect(line.classes()).toContain("g-text-body-s");
      }

      await root.trigger("click");
      expect(banner.emitted("close")).toBeUndefined();
      expect(banner.find(".g-feedback").exists()).toBe(true);

      const page = mountPage("banner", { tone, message: "Плановые работы", close: false });
      await page.get(".g-feedback").trigger("click");
      expect(page.find(".dismissed").exists()).toBe(false);
      expect(page.text()).toContain("Плановые работы");
    }
  });

  it("danger не закрывается, даже когда close включён", async () => {
    const banner = mountBanner({
      tone: "danger",
      message: "Нет связи со шкафом\nПроверьте канал ДКУ",
      close: true,
    });

    expect(banner.find("button").exists()).toBe(false);
    expect(iconNames(banner)).toEqual(["status-danger"]);
    expect(textLines(banner)).toEqual(["Нет связи со шкафом", "Проверьте канал ДКУ"]);
    await banner.get(".g-feedback").trigger("click");
    expect(banner.emitted("close")).toBeUndefined();

    const page = mountPage("banner", {
      tone: "danger",
      message: "Нет связи со шкафом",
      close: true,
    });
    await page.get(".g-feedback").trigger("click");
    expect(page.find(".g-feedback").exists()).toBe(true);
    expect(page.find("button").exists()).toBe(false);
    expect(page.text()).toContain("Нет связи со шкафом");
  });

  it("info, success и warning закрываются только крестиком", async () => {
    for (const tone of closableTones) {
      const banner = mountBanner({ tone, message: "Можно скрыть", close: true });
      const button = banner.get("button");

      expect(button.attributes("type")).toBe("button");
      expect(button.attributes("aria-label")).toBe("Закрыть");
      expect(iconNames(banner)).toEqual([`status-${tone}`, "close"]);

      await banner.get(".g-feedback__text").trigger("click");
      expect(banner.emitted("close")).toBeUndefined();
      await button.trigger("click");
      expect(banner.emitted("close")).toEqual([[]]);
      expect(banner.find(".g-feedback").exists()).toBe(true);

      const page = mountPage("banner", { tone, message: "Можно скрыть", close: true });
      await page.get(".g-feedback__text").trigger("click");
      expect(page.find(".g-feedback").exists()).toBe(true);
      await page.get("button").trigger("click");
      expect(page.find(".g-feedback").exists()).toBe(false);
      expect(page.text()).toBe("снято");
    }
  });
});

describe("Notification", () => {
  it("danger говорит alert, остальные status", () => {
    for (const tone of tones) {
      for (const density of ["default", "compact"] as const) {
        const toast = mountToast({ tone, density, message: "Команда ушла" });
        const root = toast.get(".g-feedback");

        expect(root.attributes("role")).toBe(tone === "danger" ? "alert" : "status");
        expect(root.attributes("data-kind")).toBe("notification");
        expect(root.attributes("data-tone")).toBe(tone);
        expect(root.attributes("data-density")).toBe(density);
        expect(iconNames(toast)[0]).toBe(`status-${tone}`);
      }
    }
  });

  it("крестик снимает тост, текст тоста — нет", async () => {
    for (const tone of tones) {
      const message = tone === "success" ? "Команда выполнена\nКонтактор включён" : "Команда не прошла";
      const toast = mountToast({ tone, message });

      expect(toast.props("close")).toBe(true);
      expect(toast.props("density")).toBe("default");
      expect(toast.get(".g-feedback").attributes("role")).toBe(tone === "danger" ? "alert" : "status");
      expect(toast.get("button").attributes("aria-label")).toBe("Закрыть");
      expect(iconNames(toast)).toEqual([`status-${tone}`, "close"]);
      if (tone === "success") {
        expect(textLines(toast)).toEqual(["Команда выполнена", "Контактор включён"]);
      }

      await toast.get(".g-feedback__text").trigger("click");
      expect(toast.emitted("close")).toBeUndefined();
      expect(toast.find(".g-feedback").exists()).toBe(true);
      await toast.get("button").trigger("click");
      expect(toast.emitted("close")).toEqual([[]]);

      const page = mountPage("notification", { tone, message, density: "compact" });
      expect(page.get(".g-feedback").attributes("data-density")).toBe("compact");
      expect(page.get(".g-feedback").attributes("role")).toBe(tone === "danger" ? "alert" : "status");
      await page.get(".g-feedback__text").trigger("click");
      expect(page.find(".g-feedback").exists()).toBe(true);
      await page.get("button").trigger("click");
      expect(page.find(".g-feedback").exists()).toBe(false);
      expect(page.text()).toBe("снято");
    }
  });

  it("close: false оставляет тост на экране", async () => {
    for (const tone of tones) {
      const toast = mountToast({ tone, message: "Команда ушла", close: false, density: "compact" });

      expect(toast.find("button").exists()).toBe(false);
      expect(iconNames(toast)).toEqual([`status-${tone}`]);
      expect(toast.get(".g-feedback").attributes("role")).toBe(tone === "danger" ? "alert" : "status");
      expect(toast.get(".g-feedback").attributes("data-density")).toBe("compact");
      await toast.get(".g-feedback").trigger("click");
      expect(toast.emitted("close")).toBeUndefined();
      expect(toast.text()).toContain("Команда ушла");

      const page = mountPage("notification", { tone, message: "Команда ушла", close: false });
      await page.get(".g-feedback").trigger("click");
      expect(page.find("button").exists()).toBe(false);
      expect(page.find(".dismissed").exists()).toBe(false);
      expect(page.text()).toContain("Команда ушла");
    }
  });
});

describe("EventCard", () => {
  it("показывает имя, дату и время", () => {
    for (const state of [undefined, "default"] as const) {
      const card = mountEvent(state ? { state } : {});
      const article = card.get("article");
      const meta = article.findAll(".g-event__meta span");

      expect(article.classes()).toContain("g-event");
      expect(article.attributes("data-state")).toBeUndefined();
      expect(article.attributes("data-tone")).toBeUndefined();
      expect(article.attributes("data-kind")).toBeUndefined();
      expect(article.attributes("role")).toBeUndefined();
      expect(article.find("button").exists()).toBe(false);
      expect(article.findComponent(Icon).exists()).toBe(false);
      expect(article.get(".g-event__name").text()).toBe("Нет связи с ДКУ 02-90-001 УХЛ1");
      expect(article.get(".g-event__name").classes()).toContain("g-text-body-m");
      expect(meta.map((node) => node.text())).toEqual(["25.01.2026", "09:25:10"]);
      for (const node of meta) expect(node.classes()).toContain("g-text-body-s");
    }
  });

  it("error — состояние карточки, не тон страницы", () => {
    const card = mountEvent({ state: "error" });
    const article = card.get("article");

    expect(article.attributes("data-state")).toBe("error");
    expect(article.attributes("data-tone")).toBeUndefined();
    expect(article.attributes("role")).toBeUndefined();
    expect(article.find(".g-feedback").exists()).toBe(false);
    expect(article.find("button").exists()).toBe(false);
    expect(article.get(".g-event__name").text()).toBe("Нет связи с ДКУ 02-90-001 УХЛ1");
    expect(article.findAll(".g-event__meta span").map((node) => node.text())).toEqual([
      "25.01.2026",
      "09:25:10",
    ]);
  });
});
