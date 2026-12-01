import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import { axe } from "vitest-axe";
import OverlayPanel from "../src/components/OverlayPanel.vue";
import type { OverlayKind } from "../src/components/OverlayPanel.vue";

type PanelProps = {
  kind: OverlayKind;
  title: string;
  body: string;
  inline?: boolean;
  close?: boolean;
  cancel?: boolean;
  action?: boolean;
  actionLabel?: string;
};

const opened: VueWrapper[] = [];

function mountPanel(props: PanelProps, options: { attachTo?: HTMLElement; attrs?: Record<string, string> } = {}) {
  const wrapper = mount(OverlayPanel, {
    props,
    attrs: options.attrs,
    attachTo: options.attachTo ?? document.body,
  });
  opened.push(wrapper);
  return wrapper;
}

function pressKey(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  window.dispatchEvent(event);
  return event;
}

function panelByTitle(title: string): HTMLElement {
  const panel = document.querySelector<HTMLElement>(`.g-panel[aria-label="${title}"]`);
  if (!panel) throw new Error(`Нет панели «${title}»`);
  return panel;
}

function overlayOf(title: string): HTMLElement {
  const overlay = panelByTitle(title).parentElement;
  if (!(overlay instanceof HTMLElement)) throw new Error(`Нет слоя «${title}»`);
  return overlay;
}

function buttonsOf(title: string): HTMLButtonElement[] {
  return [...panelByTitle(title).querySelectorAll("button")];
}

beforeEach(() => {
  document.body.style.overflow = "";
});

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

describe("OverlayPanel: модальный слой", () => {
  it("переносит панель в body и забирает фокус внутрь", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const trigger = document.createElement("button");
    trigger.textContent = "Открыть";
    host.appendChild(trigger);
    trigger.focus();

    mountPanel({ kind: "dialog", title: "Заголовок", body: "Текст" }, { attachTo: host });
    const overlay = overlayOf("Заголовок");

    expect(overlay.parentElement).toBe(document.body);
    expect(host.contains(overlay)).toBe(false);
    expect(overlay.classList.contains("g-overlay--inline")).toBe(false);
    expect(panelByTitle("Заголовок").contains(document.activeElement)).toBe(true);
    expect(document.activeElement).not.toBe(trigger);
  });

  it("возвращает фокус на вызвавший элемент и снимает блокировку скролла", () => {
    document.body.style.overflow = "auto";
    const trigger = document.createElement("button");
    trigger.textContent = "Открыть";
    document.body.appendChild(trigger);
    trigger.focus();

    const wrapper = mountPanel({ kind: "dialog", title: "Заголовок", body: "Текст" });
    expect(document.body.style.overflow).toBe("hidden");
    expect(document.activeElement).not.toBe(trigger);

    wrapper.unmount();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe("auto");
  });

  it("держит overflow, пока открыт хотя бы один слой", () => {
    document.body.style.overflow = "auto";
    const bottom = mountPanel({ kind: "dialog", title: "Низ", body: "Текст" });
    const top = mountPanel({ kind: "confirm", title: "Верх", body: "Текст" });

    expect(document.body.style.overflow).toBe("hidden");
    top.unmount();
    expect(document.body.style.overflow).toBe("hidden");
    bottom.unmount();
    expect(document.body.style.overflow).toBe("auto");
  });

  it("циклит Tab только внутри верхней панели", () => {
    mountPanel({ kind: "dialog", title: "Низ", body: "Текст" });
    mountPanel({ kind: "dialog", title: "Верх", body: "Текст" });
    const topButtons = buttonsOf("Верх");
    const bottomFirst = buttonsOf("Низ")[0];

    topButtons[topButtons.length - 1].focus();
    const forward = pressKey("Tab");
    expect(forward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(topButtons[0]);

    const backward = pressKey("Tab", { shiftKey: true });
    expect(backward.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(topButtons[topButtons.length - 1]);
    expect(document.activeElement).not.toBe(bottomFirst);
  });

  it("с середины панели отдаёт Tab браузеру и возвращает фокус снаружи", () => {
    const outside = document.createElement("button");
    outside.textContent = "Снаружи";
    document.body.appendChild(outside);
    mountPanel({ kind: "dialog", title: "Заголовок", body: "Текст" });
    const panelButtons = buttonsOf("Заголовок");

    panelButtons[0].focus();
    const middle = pressKey("Tab");
    expect(middle.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(panelButtons[0]);

    outside.focus();
    pressKey("Tab");
    expect(document.activeElement).toBe(panelButtons[0]);
    outside.focus();
    pressKey("Tab", { shiftKey: true });
    expect(document.activeElement).toBe(panelButtons[panelButtons.length - 1]);
  });

  it.each(["dialog", "confirm", "form"] as const)("Escape закрывает только верхний %s", (kind) => {
    const bottom = mountPanel({ kind: "dialog", title: "Низ", body: "Текст" });
    const top = mountPanel({ kind, title: "Верх", body: "Текст" });
    const heard = vi.fn();
    window.addEventListener("keydown", heard, true);

    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(heard).not.toHaveBeenCalled();
    expect(top.emitted("close")).toHaveLength(1);
    expect(bottom.emitted("close")).toBeUndefined();

    top.unmount();
    pressKey("Escape");
    expect(bottom.emitted("close")).toHaveLength(1);
    window.removeEventListener("keydown", heard, true);
  });

  it("confirm-danger глотает Escape и не закрывает слой под собой", () => {
    const bottom = mountPanel({ kind: "dialog", title: "Низ", body: "Текст" });
    const danger = mountPanel({ kind: "confirm-danger", title: "Удалить", body: "Безвозвратно" });
    const heard = vi.fn();
    window.addEventListener("keydown", heard);

    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(heard).not.toHaveBeenCalled();
    expect(danger.emitted("close")).toBeUndefined();
    expect(bottom.emitted("close")).toBeUndefined();

    danger.unmount();
    pressKey("Escape");
    expect(bottom.emitted("close")).toHaveLength(1);
    window.removeEventListener("keydown", heard);
  });

  it("после закрытия стека Escape снова проходит мимо", () => {
    const wrapper = mountPanel({ kind: "dialog", title: "Заголовок", body: "Текст" });
    wrapper.unmount();
    const heard = vi.fn();
    window.addEventListener("keydown", heard);
    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(false);
    expect(heard).toHaveBeenCalledOnce();
    window.removeEventListener("keydown", heard);
  });

  it("возвращает фокус в нижнюю панель, когда закрывается верхняя", () => {
    const trigger = document.createElement("button");
    trigger.textContent = "Открыть";
    document.body.appendChild(trigger);
    trigger.focus();

    const bottom = mountPanel({ kind: "dialog", title: "Низ", body: "Текст" });
    const bottomButton = buttonsOf("Низ")[0];
    expect(document.activeElement).toBe(bottomButton);

    const top = mountPanel({ kind: "confirm", title: "Верх", body: "Текст" });
    expect(panelByTitle("Верх").contains(document.activeElement)).toBe(true);

    top.unmount();
    expect(document.activeElement).toBe(bottomButton);
    bottom.unmount();
    expect(document.activeElement).toBe(trigger);
  });

  it("включает поле слота в цикл Tab", () => {
    const wrapper = mount(OverlayPanel, {
      props: { kind: "form", title: "Форма", body: "Текст" },
      slots: { default: '<input class="slot-field" />' },
      attachTo: document.body,
    });
    opened.push(wrapper);
    const field = panelByTitle("Форма").querySelector("input");
    expect(field).toBeInstanceOf(HTMLInputElement);
    field?.focus();
    const event = pressKey("Tab", { shiftKey: true });
    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(field);
  });

  it("без кнопок фокус встаёт на диалог", () => {
    mountPanel({
      kind: "confirm-danger",
      title: "Пусто",
      body: "Нет кнопок",
      cancel: false,
      action: false,
    });
    const panel = panelByTitle("Пусто");
    expect(document.activeElement).toBe(panel);
    expect(panel.getAttribute("tabindex")).toBe("-1");
    const event = pressKey("Tab");
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(panel);
  });

  it("кнопки и scrim сохраняют прежний контракт", () => {
    const dialog = mountPanel({ kind: "dialog", title: "Заголовок", body: "Текст", actionLabel: "Готово" });
    overlayOf("Заголовок").click();
    expect(dialog.emitted("close")).toHaveLength(1);
    buttonsOf("Заголовок")[1].click();
    expect(dialog.emitted("cancel")).toHaveLength(1);

    const danger = mountPanel({ kind: "confirm-danger", title: "Удалить", body: "Безвозвратно" });
    overlayOf("Удалить").click();
    expect(danger.emitted("close")).toBeUndefined();
    buttonsOf("Удалить")[1].click();
    expect(danger.emitted("action")).toHaveLength(1);
  });

  it("класс снаружи остаётся на панели", () => {
    mountPanel(
      { kind: "dialog", title: "Заголовок", body: "Текст" },
      { attrs: { class: "overlay-stage", id: "layer" } },
    );
    const overlay = overlayOf("Заголовок");
    expect(overlay.classList.contains("overlay-stage")).toBe(true);
    expect(overlay.classList.contains("g-overlay")).toBe(true);
    expect(overlay.id).toBe("layer");
  });
});

describe("OverlayPanel: inline", () => {
  it("остаётся в родителе без ловушки, Teleport и блокировки скролла", () => {
    document.body.style.overflow = "auto";
    const host = document.createElement("div");
    document.body.appendChild(host);
    const outside = document.createElement("button");
    outside.textContent = "Снаружи";
    host.appendChild(outside);
    outside.focus();

    const first = mountPanel(
      { inline: true, kind: "dialog", title: "Первая", body: "Текст" },
      { attachTo: host, attrs: { class: "overlay-stage" } },
    );
    const second = mountPanel(
      { inline: true, kind: "confirm", title: "Вторая", body: "Текст" },
      { attachTo: host },
    );

    expect(host.contains(first.get(".g-overlay").element)).toBe(true);
    expect(host.contains(second.get(".g-overlay").element)).toBe(true);
    expect(first.get(".g-overlay").classes()).toContain("g-overlay--inline");
    expect(first.get(".g-overlay").classes()).toContain("overlay-stage");
    expect(document.body.style.overflow).toBe("auto");
    expect(document.activeElement).toBe(outside);

    const event = pressKey("Escape");
    expect(event.defaultPrevented).toBe(false);
    expect(first.emitted("close")).toBeUndefined();
    expect(second.emitted("close")).toBeUndefined();

    const buttons = first.findAll("button");
    const last = buttons[buttons.length - 1]?.element;
    expect(last).toBeInstanceOf(HTMLButtonElement);
    last?.focus();
    const tab = pressKey("Tab");
    expect(tab.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(last);
  });
});

describe("OverlayPanel: вход пакета", () => {
  it("модуль стека не экспортируется из src/index.ts", () => {
    const testsDir = (import.meta as unknown as { dirname: string }).dirname;
    const source = readFileSync(`${testsDir}/../src/index.ts`, "utf8");
    expect(source).not.toContain("overlay-stack");
  });
});

describe("OverlayPanel: axe", () => {
  it("диалог имеет имя", async () => {
    mountPanel({ kind: "dialog", title: "Заголовок", body: "Текст" });
    const results = await axe(overlayOf("Заголовок"), {
      rules: {
        "color-contrast": { enabled: false },
        region: { enabled: false },
      },
    });
    expect(results).toHaveNoViolations();
  });
});
