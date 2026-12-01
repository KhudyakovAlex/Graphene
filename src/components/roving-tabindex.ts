// Roving tabindex для listbox, menu, tree и grid.
// Внутренний модуль. Не экспортировать из src/index.ts.

import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
  type ComputedRef,
  type Ref,
} from "vue";

export type RovingEntry = {
  key: string;
  disabled?: boolean;
  selected?: boolean;
  current?: boolean;
  row?: number;
  col?: number;
  /** null — лист. true/false — раскрываемый узел. */
  expanded?: boolean | null;
  parentKey?: string | null;
};

const LINEAR = new Set(["ArrowDown", "ArrowUp", "Home", "End"]);
const GRID = new Set(["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"]);

function enabledOf(items: RovingEntry[]): RovingEntry[] {
  return items.filter((item) => !item.disabled);
}

function resolveEl(target: unknown): HTMLElement | null {
  if (target instanceof HTMLElement) return target;
  if (target && typeof target === "object" && "$el" in target) {
    const el = (target as { $el: unknown }).$el;
    if (el instanceof HTMLElement) return el;
  }
  return null;
}

function prefers(items: RovingEntry[]): RovingEntry | undefined {
  return items.find((item) => item.selected) ?? items.find((item) => item.current) ?? items[0];
}

export function linearTarget(items: RovingEntry[], active: string | null, key: string): string | null {
  if (!LINEAR.has(key)) return null;
  const list = enabledOf(items);
  if (!list.length) return null;
  const index = list.findIndex((item) => item.key === active);
  if (key === "Home") return list[0].key;
  if (key === "End") return list[list.length - 1].key;
  const start = index < 0 ? 0 : index;
  const next = key === "ArrowDown" ? Math.min(list.length - 1, start + (index < 0 ? 0 : 1)) : Math.max(0, start - (index < 0 ? 0 : 1));
  return list[next].key;
}

export function gridTarget(items: RovingEntry[], active: string | null, key: string): string | null {
  if (!GRID.has(key)) return null;
  const list = enabledOf(items).filter((item) => item.row != null && item.col != null);
  if (!list.length) return null;
  const current = list.find((item) => item.key === active) ?? list[0];
  const row = current.row ?? 0;
  const col = current.col ?? 0;
  const at = (nextRow: number, nextCol: number) =>
    list.find((item) => item.row === nextRow && item.col === nextCol)?.key;
  const rowItems = (nextRow: number) =>
    list.filter((item) => item.row === nextRow).sort((a, b) => (a.col ?? 0) - (b.col ?? 0));

  if (key === "Home") return rowItems(row)[0]?.key ?? current.key;
  if (key === "End") {
    const same = rowItems(row);
    return same[same.length - 1]?.key ?? current.key;
  }
  if (key === "ArrowDown") return at(row + 1, col) ?? current.key;
  if (key === "ArrowUp") return at(row - 1, col) ?? current.key;
  if (key === "ArrowRight") return at(row, col + 1) ?? rowItems(row + 1)[0]?.key ?? current.key;
  const earlier = col > 0 ? rowItems(row).filter((item) => (item.col ?? 0) < col) : [];
  const previous = earlier.length ? earlier[earlier.length - 1].key : undefined;
  if (previous) return previous;
  const above = rowItems(row - 1);
  return above[above.length - 1]?.key ?? current.key;
}

export function useKeyedRoving(source: ComputedRef<RovingEntry[]> | Ref<RovingEntry[]>) {
  const activeKey = ref<string | null>(null);
  const elements = new Map<string, HTMLElement>();

  function enabled() {
    return enabledOf(source.value);
  }

  watch(
    source,
    () => {
      const items = enabled();
      if (items.some((item) => item.key === activeKey.value)) return;
      activeKey.value = prefers(items)?.key ?? null;
    },
    { immediate: true },
  );

  function tabindex(key: string): 0 | -1 {
    return activeKey.value === key ? 0 : -1;
  }

  function setEl(key: string, target: unknown) {
    const el = resolveEl(target);
    if (el) elements.set(key, el);
    else elements.delete(key);
  }

  function focusKey(key: string) {
    if (!enabled().some((item) => item.key === key)) return;
    activeKey.value = key;
    elements.get(key)?.focus();
  }

  function focusActive() {
    const key = activeKey.value ?? enabled()[0]?.key;
    if (key) focusKey(key);
  }

  function onLinearKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = linearTarget(source.value, activeKey.value, event.key);
    if (target == null) return;
    event.preventDefault();
    if (target !== activeKey.value) focusKey(target);
  }

  function onGridKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = gridTarget(source.value, activeKey.value, event.key);
    if (target == null) return;
    event.preventDefault();
    if (target !== activeKey.value) focusKey(target);
  }

  function onTreeKey(event: KeyboardEvent, toggle: (key: string) => void, activate: (key: string) => void) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    if (LINEAR.has(key)) {
      onLinearKey(event);
      return;
    }
    const current = source.value.find((item) => item.key === activeKey.value);
    if (!current || current.disabled) return;
    if (key === "ArrowRight") {
      event.preventDefault();
      if (current.expanded === false) {
        toggle(current.key);
        return;
      }
      if (current.expanded === true) {
        const child = enabled().find((item) => item.parentKey === current.key);
        if (child) focusKey(child.key);
      }
      return;
    }
    if (key === "ArrowLeft") {
      event.preventDefault();
      if (current.expanded === true) {
        toggle(current.key);
        return;
      }
      if (current.parentKey && enabled().some((item) => item.key === current.parentKey)) focusKey(current.parentKey);
      return;
    }
    if ((key === "Enter" || key === " ") && !(event.target instanceof HTMLButtonElement)) {
      event.preventDefault();
      if (current.expanded != null) toggle(current.key);
      else activate(current.key);
    }
  }

  const hasEnabled = computed(() => enabled().length > 0);

  return { activeKey, tabindex, setEl, focusKey, focusActive, onLinearKey, onGridKey, onTreeKey, hasEnabled };
}

type MenuMember = {
  key: number;
  el: HTMLElement;
  disabled: () => boolean;
  selected: () => boolean;
};

type LiveMenu = {
  items: MenuMember[];
  version: Ref<number>;
  moved: Ref<number | null>;
  activeKey: ComputedRef<number | null>;
  onKey: (event: KeyboardEvent) => void;
};

const menus = new WeakMap<HTMLElement, LiveMenu>();
let menuSequence = 0;

function ensureMenu(parent: HTMLElement): LiveMenu {
  const existing = menus.get(parent);
  if (existing) return existing;
  const items: MenuMember[] = [];
  const version = ref(0);
  const moved = ref<number | null>(null);
  const activeKey = computed(() => {
    const generation = version.value;
    const list = items.filter((item) => generation >= 0 && !item.disabled());
    if (moved.value != null && list.some((item) => item.key === moved.value)) return moved.value;
    return (list.find((item) => item.selected()) ?? list[0])?.key ?? null;
  });
  const live: LiveMenu = {
    items,
    version,
    moved,
    activeKey,
    onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const target = linearTarget(
        items.map((item) => ({ key: String(item.key), disabled: item.disabled(), selected: item.selected() })),
        activeKey.value == null ? null : String(activeKey.value),
        event.key,
      );
      if (target == null) return;
      event.preventDefault();
      const next = Number(target);
      if (next !== activeKey.value) {
        moved.value = next;
        items.find((item) => item.key === next)?.el.focus();
      }
    },
  };
  parent.addEventListener("keydown", live.onKey);
  menus.set(parent, live);
  return live;
}

function leaveMenu(parent: HTMLElement, key: number) {
  const live = menus.get(parent);
  if (!live) return;
  const index = live.items.findIndex((item) => item.key === key);
  if (index >= 0) live.items.splice(index, 1);
  if (live.moved.value === key) live.moved.value = null;
  live.version.value += 1;
  if (live.items.length) return;
  parent.removeEventListener("keydown", live.onKey);
  menus.delete(parent);
}

/** Пункт внутри родителя role=menu получает menuitem и roving tabindex. Вне меню не меняется. */
export function useMenuItem(
  root: Ref<HTMLElement | null>,
  meta: () => { disabled: boolean; selected: boolean },
): { joined: Ref<boolean>; tabindex: ComputedRef<0 | -1 | undefined> } {
  const joined = ref(false);
  const tab = ref<0 | -1 | undefined>(undefined);
  let stop = () => {};

  onMounted(() => {
    const el = root.value;
    const parent = el?.parentElement;
    if (!el || !parent || parent.getAttribute("role") !== "menu") return;
    const live = ensureMenu(parent);
    const key = ++menuSequence;
    live.items.push({
      key,
      el,
      disabled: () => meta().disabled,
      selected: () => meta().selected,
    });
    live.version.value += 1;
    joined.value = true;
    const stopWatch = watch(
      live.activeKey,
      (current) => {
        tab.value = current === key ? 0 : -1;
      },
      { immediate: true },
    );
    stop = () => {
      stopWatch();
      leaveMenu(parent, key);
    };
  });

  onBeforeUnmount(() => stop());

  return { joined, tabindex: computed(() => tab.value) };
}
