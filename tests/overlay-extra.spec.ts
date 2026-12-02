import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, ref, type VNode } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import OverlayPanel from "../src/components/OverlayPanel.vue";
import Popover from "../src/components/Popover.vue";
import { lockBodyScroll, pushOverlayLayer } from "../src/components/overlay-stack";

const opened: VueWrapper[] = [];

function track<T extends VueWrapper>(wrapper: T): T {
  opened.push(wrapper);
  return wrapper;
}

function pressKey(key: string): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  window.dispatchEvent(event);
  return event;
}

function pointerDown(target: EventTarget): void {
  target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
}

function panelByTitle(title: string): HTMLElement {
  const panel = document.querySelector<HTMLElement>(`.g-panel[aria-label="${title}"]`);
  if (!panel) throw new Error(`Нет панели «${title}»`);
  return panel;
}

function buttonByText(root: ParentNode, text: string): HTMLButtonElement {
  const button = [...root.querySelectorAll("button")].find((item) => item.textContent?.trim() === text);
  if (!(button instanceof HTMLButtonElement)) throw new Error(`Нет кнопки «${text}»`);
  return button;
}

beforeEach(() => {
  document.body.style.overflow = "";
});

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

const Scene = defineComponent({
  name: "OverlayScene",
  setup(_props, { slots }) {
    return () => slots.default?.();
  },
});

function mountScene(render: () => VNode) {
  return track(mount(Scene, {
    slots: { default: render },
    attachTo: document.body,
  }));
}

function mountPopover() {
  const anchor = document.createElement("button");
  anchor.type = "button";
  anchor.className = "anchor";
  anchor.textContent = "Меню";
  document.body.appendChild(anchor);
  anchor.focus();

  const show = ref(true);
  const host = mountScene(() => h("div", { class: "scene" }, [
    h("div", { class: "outside" }, "Страница"),
    show.value
      ? h(Popover, {
          title: "Слои",
          body: "Панель у якоря",
          onClose: () => { show.value = false; },
        }, {
          actions: () => h("button", { class: "inside", type: "button" }, "Действие"),
        })
      : h("p", { class: "closed" }, "закрыто"),
  ]));

  return { host, anchor };
}

describe("Popover", () => {
  it("закрывается по Escape и возвращает фокус на якорь", async () => {
    const { host, anchor } = mountPopover();
    const inside = host.get("button.inside").element as HTMLButtonElement;
    inside.focus();
    expect(document.activeElement).toBe(inside);

    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(true);
    await nextTick();

    expect(host.find(".g-popover").exists()).toBe(false);
    expect(host.find(".closed").exists()).toBe(true);
    expect(document.activeElement).toBe(anchor);
    expect(document.body.style.overflow).not.toBe("hidden");

    const heard = vi.fn();
    window.addEventListener("keydown", heard);
    const again = pressKey("Escape");
    expect(again.defaultPrevented).toBe(false);
    expect(heard).toHaveBeenCalledOnce();
    window.removeEventListener("keydown", heard);
  });

  it("закрывается по клику вне и возвращает фокус на якорь", async () => {
    const { host, anchor } = mountPopover();
    const inside = host.get("button.inside").element as HTMLButtonElement;
    inside.focus();

    pointerDown(host.get(".outside").element);
    await nextTick();

    expect(host.find(".g-popover").exists()).toBe(false);
    expect(document.activeElement).toBe(anchor);
  });

  it("клик внутри и клик по якорю панель не снимают", () => {
    const { host, anchor } = mountPopover();
    pointerDown(host.get(".g-popover").element);
    pointerDown(host.get("button.inside").element);
    pointerDown(anchor);

    expect(host.find(".g-popover").exists()).toBe(true);
    expect(host.get(".g-popover").attributes("aria-modal")).toBeUndefined();
    expect(document.querySelector(".g-overlay")).toBeNull();
  });

  it("не ловит Tab и не блокирует прокрутку страницы", () => {
    document.body.style.overflow = "auto";
    const { host } = mountPopover();
    const inside = host.get("button.inside").element as HTMLButtonElement;
    inside.focus();

    const tab = pressKey("Tab");
    expect(tab.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(inside);
    expect(document.body.style.overflow).toBe("auto");
  });

  it("клик вне и Escape снимают только верхний Popover", async () => {
    const lower = ref(true);
    const upper = ref(true);
    const host = mountScene(() => h("div", [
      lower.value
        ? h(Popover, {
            title: "Низ",
            body: "Первый",
            onClose: () => { lower.value = false; },
          })
        : null,
      upper.value
        ? h(Popover, {
            title: "Верх",
            body: "Второй",
            onClose: () => { upper.value = false; },
          })
        : null,
    ]));

    const panels = host.findAll(".g-popover");
    pointerDown(panels[1].element);
    await nextTick();
    expect(host.text()).toContain("Первый");
    expect(host.text()).toContain("Второй");

    pointerDown(panels[0].element);
    await nextTick();
    expect(host.text()).toContain("Первый");
    expect(host.text()).not.toContain("Второй");

    pressKey("Escape");
    await nextTick();
    expect(host.text()).not.toContain("Первый");
  });

  it("модальный слой забирает Escape раньше Popover", async () => {
    const { host, anchor } = mountPopover();
    const inside = host.get("button.inside").element as HTMLButtonElement;
    inside.focus();

    const dialog = track(mount(OverlayPanel, {
      props: { kind: "dialog", title: "Заголовок", body: "Текст" },
      attachTo: document.body,
    }));

    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(dialog.emitted("close")).toHaveLength(1);
    expect(host.find(".g-popover").exists()).toBe(true);

    dialog.unmount();
    const insideAgain = host.get("button.inside").element as HTMLButtonElement;
    insideAgain.focus();
    pressKey("Escape");
    await nextTick();
    expect(host.find(".g-popover").exists()).toBe(false);
    expect(document.activeElement).toBe(anchor);
  });
});

describe("Confirm_Danger", () => {
  function mountDanger(options: { close?: boolean; hideOnClose?: boolean } = {}) {
    const alive = ref(true);
    const log: string[] = [];
    const host = mountScene(() => alive.value
      ? h(OverlayPanel, {
          kind: "confirm-danger",
          title: "Удалить объект",
          body: "Безвозвратно",
          close: options.close,
          onClose: () => {
            log.push("close");
            if (options.hideOnClose) alive.value = false;
          },
          onCancel: () => {
            log.push("cancel");
            alive.value = false;
          },
          onAction: () => {
            log.push("action");
            alive.value = false;
          },
        })
      : h("p", { class: "dismissed" }, "снято"));
    return { host, log };
  }

  it("закрывается кнопкой отмены, но не scrim, Escape и текстом", async () => {
    const dialog = track(mount(OverlayPanel, {
      props: { kind: "dialog", title: "Диалог", body: "Текст" },
      attachTo: document.body,
    }));
    const { host, log } = mountDanger();
    const panel = panelByTitle("Удалить объект");

    expect(panel.querySelector("[aria-label='Закрыть']")).toBeNull();
    expect(buttonByText(panel, "Удалить").dataset.family).toBe("danger");
    expect(buttonByText(panel, "Отмена").dataset.family).toBe("secondary");

    panel.parentElement?.click();
    panel.querySelector(".g-panel__title")?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    pressKey("Escape");
    await nextTick();

    expect(log).toEqual([]);
    expect(host.find(".dismissed").exists()).toBe(false);
    expect(dialog.emitted("close")).toBeUndefined();
    expect(panelByTitle("Диалог").isConnected).toBe(true);

    buttonByText(panelByTitle("Удалить объект"), "Отмена").click();
    await nextTick();
    expect(log).toEqual(["cancel"]);
    expect(host.find(".dismissed").exists()).toBe(true);
    expect(dialog.emitted("close")).toBeUndefined();

    pressKey("Escape");
    expect(dialog.emitted("close")).toHaveLength(1);
  });

  it("кнопка действия снимает только confirm-danger", async () => {
    const dialog = track(mount(OverlayPanel, {
      props: { kind: "dialog", title: "Диалог", body: "Текст" },
      attachTo: document.body,
    }));
    const { host, log } = mountDanger();

    buttonByText(panelByTitle("Удалить объект"), "Удалить").click();
    await nextTick();

    expect(log).toEqual(["action"]);
    expect(host.find(".dismissed").exists()).toBe(true);
    expect(dialog.emitted("close")).toBeUndefined();
    expect(panelByTitle("Диалог").isConnected).toBe(true);
  });

  it("крестик включается только пропом close и тоже является кнопкой", async () => {
    const { host, log } = mountDanger({ close: true, hideOnClose: true });
    const panel = panelByTitle("Удалить объект");
    const closeButton = panel.querySelector("[aria-label='Закрыть']");
    expect(closeButton).toBeInstanceOf(HTMLButtonElement);

    panel.parentElement?.click();
    pressKey("Escape");
    await nextTick();
    expect(log).toEqual([]);
    expect(host.find(".dismissed").exists()).toBe(false);

    (closeButton as HTMLButtonElement).click();
    await nextTick();
    expect(log).toEqual(["close"]);
    expect(host.find(".dismissed").exists()).toBe(true);
  });
});

describe("overlay-stack", () => {
  it("Escape доходит только до верхнего слоя и не до следующего слушателя", () => {
    const low = vi.fn();
    const high = vi.fn();
    const releaseLow = pushOverlayLayer(low);
    const releaseHigh = pushOverlayLayer(high);
    const late = vi.fn();
    window.addEventListener("keydown", late, true);
    try {
      const first = pressKey("Escape");
      expect(first.defaultPrevented).toBe(true);
      expect(high).toHaveBeenCalledOnce();
      expect(low).not.toHaveBeenCalled();
      expect(late).not.toHaveBeenCalled();

      releaseHigh();
      const second = pressKey("Escape");
      expect(second.defaultPrevented).toBe(true);
      expect(low).toHaveBeenCalledOnce();
      expect(high).toHaveBeenCalledOnce();
    } finally {
      releaseHigh();
      releaseLow();
      window.removeEventListener("keydown", late, true);
    }
  });

  it("снятие нижнего слоя оставляет верхний, повторный release безопасен", () => {
    const low = vi.fn();
    const high = vi.fn();
    const releaseLow = pushOverlayLayer(low);
    const releaseHigh = pushOverlayLayer(high);
    try {
      releaseLow();
      releaseLow();
      const event = pressKey("Escape");
      expect(event.defaultPrevented).toBe(true);
      expect(high).toHaveBeenCalledOnce();
      expect(low).not.toHaveBeenCalled();
    } finally {
      releaseHigh();
      releaseLow();
    }
  });

  it("пустой стек пропускает Escape", () => {
    const release = pushOverlayLayer(() => {});
    release();
    release();
    const heard = vi.fn();
    window.addEventListener("keydown", heard);
    try {
      const event = pressKey("Escape");
      expect(event.defaultPrevented).toBe(false);
      expect(heard).toHaveBeenCalledOnce();
    } finally {
      window.removeEventListener("keydown", heard);
    }
  });

  it("Tab получает только верхний слой и стек его не глушит", () => {
    const low = vi.fn();
    const high = vi.fn();
    const releaseLow = pushOverlayLayer(low);
    const releaseHigh = pushOverlayLayer(high);
    try {
      const event = pressKey("Tab");
      expect(event.defaultPrevented).toBe(false);
      expect(high).toHaveBeenCalledOnce();
      expect(high.mock.calls[0]?.[0]).toBe(event);
      expect(low).not.toHaveBeenCalled();
    } finally {
      releaseHigh();
      releaseLow();
    }
  });

  it("прочие клавиши стек не перехватывает", () => {
    const layer = vi.fn();
    const release = pushOverlayLayer(layer);
    try {
      const event = pressKey("Enter");
      expect(event.defaultPrevented).toBe(false);
      expect(layer).not.toHaveBeenCalled();
    } finally {
      release();
    }
  });

  it("вложенная блокировка скролла возвращает прежний overflow", () => {
    document.body.style.overflow = "scroll";
    const outer = lockBodyScroll();
    const inner = lockBodyScroll();
    try {
      expect(document.body.style.overflow).toBe("hidden");
      inner();
      expect(document.body.style.overflow).toBe("hidden");
      inner();
      expect(document.body.style.overflow).toBe("hidden");
      outer();
      expect(document.body.style.overflow).toBe("scroll");
      outer();
      expect(document.body.style.overflow).toBe("scroll");
    } finally {
      inner();
      outer();
      document.body.style.overflow = "";
    }
  });

  it("модули стека не экспортируются из src/index.ts", () => {
    const testsDir = (import.meta as unknown as { dirname: string }).dirname;
    const source = readFileSync(`${testsDir}/../src/index.ts`, "utf8");
    expect(source).not.toContain("overlay-stack");
    expect(source).not.toContain("popover-dismiss");
  });
});
