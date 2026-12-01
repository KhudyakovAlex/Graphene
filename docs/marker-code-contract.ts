/**
 * Контракт Marker ASUNO / Dominion.
 * Источник: DS_Graphene, 08 Marker.
 *
 * Пин и карточка объекта. Type × Position.
 * Map_view — доска Domain, не атом кита.
 * Строка карточки ≠ Event · 05. Панель ≠ Popover · 07.
 */

export type MarkerType = "warning" | "danger" | "info";

export type MarkerPosition = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export type MarkerProps = {
  type: MarkerType;
  position?: MarkerPosition;
  title?: string;
  events?: string[];
};

export const MARKER_PIN = 28;
export const MARKER_DOT = 14;
export const MARKER_CARD = 272;
export const MARKER_ACCENT = 2;
/** 83: от внешнего края кадра до карточки. 28 пина + зазор 55. На сетку 4 не делится. */
export const MARKER_REACH = 83;
/** 32: плечо. Пин 28 и зазор 4 до карточки. */
export const MARKER_SHOULDER = 32;
/** Мастер: шапка и две строки. 355 = 83 + 272. 136 = 32 + 104. */
export const MARKER_FRAME_W = 355;
export const MARKER_FRAME_H = 136;
/** Event, FIXED. Кнопка строки — Button_windows_M, тот же квадрат. */
export const MARKER_ROW = 36;

/** info рисуется токеном sunrise, не отдельным именем заливки. */
export const MARKER_ACCENT_TOKEN = {
  warning: "color/marker/warning",
  danger: "color/marker/danger",
  info: "color/marker/sunrise",
} as const;

export function pickMarker(q: {
  logCard?: boolean;
  floatingPanel?: boolean;
  cellFact?: boolean;
  mapPin?: boolean;
  mapScreen?: boolean;
}): "event" | "popover" | "status" | "marker" | "map-screen" | null {
  if (q.logCard) return "event";
  if (q.floatingPanel) return "popover";
  if (q.cellFact) return "status";
  if (q.mapPin) return "marker";
  if (q.mapScreen) return "map-screen";
  return null;
}
