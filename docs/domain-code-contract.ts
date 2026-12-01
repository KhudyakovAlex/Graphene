/**
 * Продуктовая доска Domain. Не страница кита и не публичный компонент.
 * Источник: DS_Graphene, страница Domain.
 *
 * Marker — 08. Event — 05. Status — 03.
 * Map_view, SHUNO_panel, indicator_* и контактор остаются на Domain.
 *
 * Marker: ./marker-code-contract.ts
 * Feedback / Event: ./feedback-code-contract.ts
 * DatePicker: ./shell-menu-contract.ts
 */

export type ProductScreen = "map-view" | "shuno-panel" | "indicator" | "contactor";

export type IndicatorKind = "door" | "fire" | "connection";
export type IndicatorState = "on" | "off";

export const INDICATOR_ON_TONE = {
  door: "warning",
  fire: "danger",
  connection: "success",
} as const;

export const DOMAIN_LIGHT_ON = "color/domain/light-on" as const;

export const CALENDAR_CARD_RANGE = "Range#562:1";

/** Куда вести вопрос. Атомы кита названы страницами, экраны Domain — product. */
export function pickDomainSurface(q: {
  chartHover?: boolean;
  logCard?: boolean;
  mapPin?: boolean;
  mapScreen?: boolean;
  cabinetCard?: boolean;
  lamp?: boolean;
  scheduleRange?: boolean;
  dateField?: boolean;
}): "graph-tooltip" | "event" | "marker" | ProductScreen | "calendar-card" | "date-picker" | null {
  if (q.chartHover) return "graph-tooltip";
  if (q.logCard) return "event";
  if (q.mapPin) return "marker";
  if (q.mapScreen) return "map-view";
  if (q.cabinetCard) return "shuno-panel";
  if (q.lamp) return "indicator";
  if (q.scheduleRange) return "calendar-card";
  if (q.dateField) return "date-picker";
  return null;
}
