// Стек модальных OverlayPanel: Escape, цикл Tab и счётчик overflow на body.
// Внутренний модуль. Не экспортировать из src/index.ts.

type Layer = {
  id: number;
  onKeydown: (event: KeyboardEvent) => void;
};

const layers: Layer[] = [];
let sequence = 0;
let listening = false;
let scrollDepth = 0;
let savedOverflow = "";

const TABBABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

function listTabbables(root: HTMLElement): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter((node) => {
    if (node.tabIndex < 0 || node.hasAttribute("disabled")) return false;
    if (node.closest("[hidden], [aria-hidden='true']")) return false;
    return true;
  });
}

function focusFallback(root: HTMLElement): void {
  const dialog = root.querySelector<HTMLElement>("[role='dialog']");
  const target = dialog ?? root;
  target.tabIndex = -1;
  target.focus();
}

export function focusInside(root: HTMLElement): void {
  const [first] = listTabbables(root);
  if (first) {
    first.focus();
    return;
  }
  focusFallback(root);
}

export function cycleTab(event: KeyboardEvent, root: HTMLElement): void {
  const items = listTabbables(root);
  const active = document.activeElement;
  const inside = active instanceof Node && root.contains(active);

  if (items.length === 0) {
    event.preventDefault();
    focusFallback(root);
    return;
  }

  const index =
    active instanceof HTMLElement
      ? items.findIndex((item) => item === active || item.contains(active))
      : -1;

  if (event.shiftKey) {
    if (!inside || index <= 0) {
      event.preventDefault();
      items[items.length - 1].focus();
    }
    return;
  }

  if (!inside || index === items.length - 1) {
    event.preventDefault();
    items[0].focus();
  }
}

function onWindowKeydown(event: KeyboardEvent): void {
  if (event.key !== "Escape" && event.key !== "Tab") return;
  const top = layers[layers.length - 1];
  if (!top) return;
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopImmediatePropagation();
  }
  top.onKeydown(event);
}

function syncListener(): void {
  if (layers.length > 0 && !listening) {
    window.addEventListener("keydown", onWindowKeydown, true);
    listening = true;
    return;
  }
  if (layers.length === 0 && listening) {
    window.removeEventListener("keydown", onWindowKeydown, true);
    listening = false;
  }
}

export function pushOverlayLayer(onKeydown: (event: KeyboardEvent) => void): () => void {
  const layer: Layer = { id: ++sequence, onKeydown };
  layers.push(layer);
  syncListener();
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const index = layers.findIndex((item) => item.id === layer.id);
    if (index !== -1) layers.splice(index, 1);
    syncListener();
  };
}

export function lockBodyScroll(): () => void {
  if (scrollDepth === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollDepth += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollDepth = Math.max(0, scrollDepth - 1);
    if (scrollDepth === 0) {
      document.body.style.overflow = savedOverflow;
      savedOverflow = "";
    }
  };
}
