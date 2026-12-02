// Лёгкий слой Popover. Не модальный: без ловушки Tab и без блокировки скролла.
// В overlay-stack не входит, чтобы не снимать цикл Tab с Dialog.
// Внутренний модуль. Не экспортировать из src/index.ts.

type Layer = {
  id: number;
  contains: (target: EventTarget | null) => boolean;
  close: () => void;
};

const layers: Layer[] = [];
let sequence = 0;
let listening = false;

function topLayer(): Layer | undefined {
  return layers[layers.length - 1];
}

function onPointerDown(event: Event): void {
  const top = topLayer();
  if (!top || top.contains(event.target)) return;
  top.close();
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key !== "Escape" || event.defaultPrevented) return;
  const top = topLayer();
  if (!top) return;
  event.preventDefault();
  event.stopImmediatePropagation();
  top.close();
}

function syncListener(): void {
  const need = layers.length > 0;
  if (need === listening) return;
  if (need) {
    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown);
  } else {
    document.removeEventListener("pointerdown", onPointerDown, true);
    window.removeEventListener("keydown", onKeyDown);
  }
  listening = need;
}

export function pushPopoverLayer(
  contains: (target: EventTarget | null) => boolean,
  close: () => void,
): () => void {
  const layer: Layer = { id: ++sequence, contains, close };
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
