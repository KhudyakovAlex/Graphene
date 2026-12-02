import { afterEach, describe, expect, it } from "vitest";
import { defineComponent, h } from "vue";
import { mount, type VueWrapper } from "@vue/test-utils";
import AppShell from "../src/components/AppShell.vue";
import MenuMain, { type MenuNavEntry } from "../src/components/MenuMain.vue";
import LoginForm from "../src/components/LoginForm.vue";
import { readComponentsCss } from "./css-rules";

const opened: VueWrapper[] = [];

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
});

function track<T extends VueWrapper>(wrapper: T): T {
  opened.push(wrapper);
  return wrapper;
}

type Density = "expanded" | "collapsed";

function panels(current = "map"): Array<{ title: string; heading?: boolean; items: MenuNavEntry[] }> {
  return [
    {
      title: "Объекты",
      items: [
        { id: "map", label: "Карта", icon: "map", current: current === "map" },
        { id: "tree", label: "Дерево устройств", icon: "connection-points", current: current === "tree" },
        { id: "cabinets", label: "Шкафы управления", icon: "elektro", state: "disabled" },
      ],
    },
    {
      title: "Панели",
      heading: false,
      items: [
        { id: "areas", label: "Участки", icon: "map" },
        { id: "lines", label: "Линии", icon: "connection-points" },
        { id: "lamps", label: "Светильники", icon: "elektro", preview: "pressed" },
      ],
    },
  ];
}

function nav(wrapper: VueWrapper, label: string) {
  const found = wrapper.findAll("button.g-nav").find((item) =>
    item.text().includes(label) || item.attributes("aria-label") === label,
  );
  if (!found) throw new Error(label);
  return found;
}

function viewButton(wrapper: VueWrapper, name: "Список" | "Сетка") {
  return wrapper.get(`button[aria-label="${name}"]`);
}

function mountMenu(props: { density?: Density; current?: string } = {}) {
  return track(mount(MenuMain, {
    props: {
      density: props.density ?? "expanded",
      groups: panels(props.current ?? "map"),
    },
  }));
}

const ShellHost = defineComponent({
  name: "ShellHost",
  props: {
    width: { type: Number, default: 1920 },
    density: { type: String, default: "expanded" },
    current: { type: String, default: "map" },
  },
  emits: ["update:density", "select"],
  setup(props, { emit }) {
    return () => h(AppShell, {
      title: "Светильники",
      inline: true,
      width: props.width as 1920 | 1440 | 1280,
      screenHeader: "single",
    }, {
      dock: () => h(MenuMain, {
        density: props.density as Density,
        groups: panels(props.current),
        "onUpdate:density": (value: Density) => emit("update:density", value),
        onSelect: (id: string) => emit("select", id),
      }),
      default: () => h("p", { class: "plate-copy" }, "Журнал"),
    });
  },
});

function mountShell(props: { width?: number; density?: Density; current?: string } = {}) {
  return track(mount(ShellHost, { props }));
}

const loginFields = '<input aria-label="Логин" /><input aria-label="Пароль" type="password" />';

function mountLogin(props: Record<string, unknown> = {}) {
  return track(mount(LoginForm, { props, slots: { default: loginFields } }));
}

function submitButton(wrapper: VueWrapper) {
  return wrapper.get("button.g-button");
}

describe("AppShell и MenuMain", () => {
  it("держит заголовок, слот и три ширины, без формы входа", async () => {
    const wrapper = track(mount(AppShell, {
      props: { title: "Журнал", inline: true },
      slots: {
        dock: "<p class='dock-copy'>Док</p>",
        default: "<p class='plate-copy'>Таблица</p>",
      },
    }));

    expect(wrapper.attributes("data-width")).toBe("1920");
    expect(wrapper.classes()).toContain("g-shell--inline");
    expect(wrapper.get("h1.g-shell__title").text()).toBe("Журнал");
    expect(wrapper.get("h1").classes()).toContain("g-text-display-m");
    expect(wrapper.get(".g-screen-header").attributes("data-type")).toBe("single");
    expect(wrapper.get(".g-screen-header").text()).toContain("Журнал");
    expect(wrapper.get(".plate-copy").text()).toBe("Таблица");
    expect(wrapper.get(".g-shell__dock").text()).toContain("Док");
    expect(wrapper.find(".g-login").exists()).toBe(false);
    expect(wrapper.find(".g-dock-rail").exists()).toBe(false);

    await wrapper.get("[aria-label='Свернуть']").trigger("click");
    await wrapper.get("[aria-label='Развернуть']").trigger("click");
    await wrapper.get("[aria-label='Закрыть окно']").trigger("click");
    expect(wrapper.emitted("minimize")).toHaveLength(1);
    expect(wrapper.emitted("maximize")).toHaveLength(1);
    expect(wrapper.emitted("close")).toHaveLength(1);

    await wrapper.setProps({ width: 1440 });
    expect(wrapper.attributes("data-width")).toBe("1440");
    await wrapper.setProps({ width: 1280 });
    expect(wrapper.attributes("data-width")).toBe("1280");
    expect(wrapper.get(".g-shell__dock").text()).toContain("Док");
  });

  it("снимает шапку, док, заголовок экрана и слот по флагам", () => {
    const wrapper = track(mount(AppShell, {
      props: {
        title: "Журнал",
        header: false,
        dock: false,
        screenHeader: false,
        slot: false,
      },
      slots: { dock: "<p>Док</p>", default: "<p>Таблица</p>" },
    }));

    expect(wrapper.find(".g-shell__header").exists()).toBe(false);
    expect(wrapper.find(".g-shell__dock").exists()).toBe(false);
    expect(wrapper.find(".g-screen-header").exists()).toBe(false);
    expect(wrapper.find("main").exists()).toBe(false);
    expect(wrapper.text()).not.toContain("Док");
    expect(wrapper.text()).not.toContain("Таблица");
  });

  it("во вкладках more текущая вкладка выбрана, это не пункт дока", () => {
    const wrapper = track(mount(AppShell, {
      props: {
        title: "Светильники",
        inline: true,
        screenHeader: "more",
        tabs: [{ id: "manual", label: "Ручное", selected: true }],
      },
    }));
    const header = wrapper.get(".g-screen-header");

    expect(header.attributes("data-type")).toBe("more");
    expect(header.attributes("role")).toBe("tablist");
    expect(header.find("[aria-current]").exists()).toBe(false);
    expect(header.findAll("[role='tab']").map((tab) => tab.attributes("aria-selected"))).toEqual(["false", "true"]);
  });

  it("текущий пункт несёт aria-current, клик сам его не переносит", async () => {
    const wrapper = mountMenu();
    const map = nav(wrapper, "Карта");
    const tree = nav(wrapper, "Дерево устройств");
    const cabinets = nav(wrapper, "Шкафы управления");
    const lamps = nav(wrapper, "Светильники");

    expect(map.attributes("aria-current")).toBe("page");
    expect(map.attributes("data-density")).toBe("expanded");
    expect(map.attributes("aria-label")).toBeUndefined();
    expect(tree.attributes("aria-current")).toBeUndefined();
    expect(cabinets.attributes("aria-current")).toBeUndefined();
    expect((cabinets.element as HTMLButtonElement).disabled).toBe(true);
    expect(lamps.attributes("aria-current")).toBeUndefined();
    expect(lamps.attributes("data-preview")).toBe("pressed");
    expect(wrapper.find("[data-state='selected']").exists()).toBe(false);

    await tree.trigger("click");
    expect(wrapper.emitted("select")).toEqual([["tree"]]);
    expect(tree.attributes("aria-current")).toBeUndefined();
    expect(map.attributes("aria-current")).toBe("page");

    await wrapper.setProps({ groups: panels("tree") });
    expect(nav(wrapper, "Дерево устройств").attributes("aria-current")).toBe("page");
    expect(nav(wrapper, "Карта").attributes("aria-current")).toBeUndefined();

    await nav(wrapper, "Шкафы управления").trigger("click");
    expect(wrapper.emitted("select")).toEqual([["tree"]]);
  });

  it("MenuToggle меняет вид пунктов и не сворачивает док в рейку", async () => {
    const wrapper = mountMenu();
    const list = viewButton(wrapper, "Список");
    const grid = viewButton(wrapper, "Сетка");

    expect(list.attributes("aria-pressed")).toBe("true");
    expect(grid.attributes("aria-pressed")).toBe("false");
    expect(wrapper.get(".g-menu-panels").attributes("data-density")).toBe("expanded");
    expect(wrapper.get(".g-menu-group").get(".g-menu-group__title").text()).toBe("Объекты");
    expect(wrapper.findAll(".g-menu-group")[1].find(".g-menu-group__title").exists()).toBe(false);
    expect(wrapper.findAll(".g-menu-group")[0].findAll(".g-nav")).toHaveLength(3);
    expect(wrapper.findAll(".g-menu-group")[1].findAll(".g-nav")).toHaveLength(3);

    const order = [...wrapper.get(".g-dock").element.children].map((node) =>
      node.classList.contains("g-divider") ? "divider" : [...node.classList][0],
    );
    expect(order).toEqual([
      "g-menu-user",
      "g-menu-clock",
      "divider",
      "g-menu-panels",
      "divider",
      "g-menu-layouts",
      "g-dock__spacer",
      "g-menu-version",
    ]);
    expect(wrapper.find(".g-dock-rail").exists()).toBe(false);

    await grid.trigger("click");
    expect(wrapper.emitted("update:density")).toEqual([["collapsed"]]);
    expect(wrapper.emitted("select")).toBeUndefined();
    expect(nav(wrapper, "Карта").attributes("data-density")).toBe("expanded");
    expect(nav(wrapper, "Карта").attributes("aria-current")).toBe("page");

    await wrapper.setProps({ density: "collapsed" });
    const current = nav(wrapper, "Карта");
    expect(viewButton(wrapper, "Сетка").attributes("aria-pressed")).toBe("true");
    expect(viewButton(wrapper, "Список").attributes("aria-pressed")).toBe("false");
    expect(wrapper.get(".g-menu-panels").attributes("data-density")).toBe("collapsed");
    expect(current.attributes("data-density")).toBe("collapsed");
    expect(current.attributes("aria-label")).toBe("Карта");
    expect(current.attributes("aria-current")).toBe("page");
    expect(current.find("span").exists()).toBe(false);
    expect(wrapper.get(".g-menu-group__title").text()).toBe("Объекты");
    expect(wrapper.find(".g-dock-rail").exists()).toBe(false);
    expect(wrapper.get(".g-menu-user").text()).toContain("adminin");
    expect(wrapper.get(".g-menu-version").text()).toContain("Доминион 2.1.12");

    await viewButton(wrapper, "Список").trigger("click");
    expect(wrapper.emitted("update:density")?.[1]).toEqual(["expanded"]);
    await wrapper.setProps({ density: "expanded" });
    expect(nav(wrapper, "Карта").find("span").text()).toBe("Карта");
    expect(nav(wrapper, "Карта").attributes("aria-current")).toBe("page");
  });

  it("в оболочке текущий пункт и переключатель живут в доке на 1280", async () => {
    const wrapper = mountShell({ width: 1280 });

    expect(wrapper.get(".g-shell").attributes("data-width")).toBe("1280");
    expect(wrapper.get("h1").text()).toBe("Светильники");
    expect(wrapper.get(".plate-copy").text()).toBe("Журнал");
    expect(wrapper.find(".g-login").exists()).toBe(false);
    expect(nav(wrapper, "Карта").attributes("aria-current")).toBe("page");
    expect(viewButton(wrapper, "Список").attributes("aria-pressed")).toBe("true");

    await viewButton(wrapper, "Сетка").trigger("click");
    expect(wrapper.emitted("update:density")).toEqual([["collapsed"]]);
    expect(wrapper.emitted("select")).toBeUndefined();
    await wrapper.setProps({ density: "collapsed", current: "tree" });

    expect(wrapper.get(".g-shell").attributes("data-width")).toBe("1280");
    expect(nav(wrapper, "Дерево устройств").attributes("aria-current")).toBe("page");
    expect(nav(wrapper, "Дерево устройств").attributes("aria-label")).toBe("Дерево устройств");
    expect(nav(wrapper, "Карта").attributes("aria-current")).toBeUndefined();
    expect(viewButton(wrapper, "Сетка").attributes("aria-pressed")).toBe("true");
    expect(wrapper.find(".g-dock-rail").exists()).toBe(false);

    await nav(wrapper, "Участки").trigger("click");
    expect(wrapper.emitted("select")).toEqual([["areas"]]);
    expect(nav(wrapper, "Участки").attributes("aria-current")).toBeUndefined();
  });

  it("ширина дока 202 и 134, рейки нет", () => {
    const css = readComponentsCss();
    expect(css).toMatch(/\.g-dock \{[^}]*width: 202px/);
    expect(css).toMatch(/\.g-shell\[data-width="1280"\] \.g-shell__dock \.g-dock \{ width: 134px; \}/);
    expect(css).not.toMatch(/dock-rail|Dock_rail/);
  });
});

describe("LoginForm", () => {
  it("отправляет форму кнопкой «Войти»", () => {
    const wrapper = mountLogin();
    const button = submitButton(wrapper);

    expect(wrapper.get("h1").text()).toBe("Вход в систему");
    expect(wrapper.find(".g-dock").exists()).toBe(false);
    expect(wrapper.find(".g-shell").exists()).toBe(false);
    expect(button.attributes("type")).toBe("submit");
    expect(button.attributes("data-family")).toBe("primary");
    expect(button.attributes("data-size")).toBe("m");
    expect(button.text()).toBe("Войти");
    expect(wrapper.find("[role='alert']").exists()).toBe(false);

    const buttonEl = button.element as HTMLButtonElement;
    (wrapper.get("form").element as HTMLFormElement).requestSubmit(buttonEl);
    expect(wrapper.emitted("submit")).toEqual([[]]);
  });

  it("показывает ошибку и даёт отправить ещё раз", async () => {
    const wrapper = mountLogin({ error: "Неверный пароль" });
    const alert = wrapper.get("[role='alert']");

    expect(alert.text()).toBe("Неверный пароль");
    expect(alert.classes()).toContain("g-text-body-s");
    expect(wrapper.get("form").attributes("aria-invalid")).toBe("true");
    expect(wrapper.get("form").attributes("aria-describedby")).toBe(alert.attributes("id"));
    expect((submitButton(wrapper).element as HTMLButtonElement).disabled).toBe(false);

    await alert.trigger("click");
    expect(wrapper.emitted("submit")).toBeUndefined();

    await wrapper.get("form").trigger("submit");
    expect(wrapper.emitted("submit")).toHaveLength(1);

    await wrapper.setProps({ error: undefined });
    expect(wrapper.find("[role='alert']").exists()).toBe(false);
    expect(wrapper.get("form").attributes("aria-invalid")).toBeUndefined();
    expect(wrapper.get("form").attributes("aria-describedby")).toBeUndefined();
  });

  it("disabled не отправляет форму", async () => {
    const wrapper = mountLogin({ state: "disabled", error: "Нет доступа" });
    const button = submitButton(wrapper);

    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    expect(button.attributes("data-state")).toBe("disabled");
    expect(button.attributes("aria-busy")).toBeUndefined();
    expect(wrapper.get("[role='alert']").text()).toBe("Нет доступа");

    (button.element as HTMLButtonElement).click();
    await button.trigger("click");
    await wrapper.get("form").trigger("submit");

    expect(wrapper.emitted("submit")).toBeUndefined();
  });

  it("loading не отправляет форму и оставляет подпись", async () => {
    const wrapper = mountLogin({ state: "loading" });
    const button = submitButton(wrapper);

    expect((button.element as HTMLButtonElement).disabled).toBe(true);
    expect(button.attributes("data-state")).toBe("loading");
    expect(button.attributes("aria-busy")).toBe("true");
    expect(wrapper.find(".g-icon--spin").exists()).toBe(true);
    expect(button.text()).toContain("Войти");

    (button.element as HTMLButtonElement).click();
    await wrapper.get("form").trigger("submit");
    expect(wrapper.emitted("submit")).toBeUndefined();

    await wrapper.setProps({ state: undefined });
    expect((submitButton(wrapper).element as HTMLButtonElement).disabled).toBe(false);
    await wrapper.get("form").trigger("submit");
    expect(wrapper.emitted("submit")).toHaveLength(1);
  });
});
