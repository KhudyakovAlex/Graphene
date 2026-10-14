/**
 * Контракт Domain ASUNO / Dominion.
 * Источник: DS_Test, 08 Domain, сентябрь 2026.
 *
 * Calendar Card ≠ DatePicker. Оба · 12. Event ≠ Banner.
 * Индикатор шкафа ≠ Status ячейки.
 *
 * DatePicker: ./shell-menu-contract.ts
 * Feedback / Event: ./feedback-code-contract.ts
 */

export type DomainSurface =
  | "event"
  | "marker"
  | "map-view"
  | "shuno-panel"
  | "indicator"
  | "calendar-card"
  | "date-picker";

export type IndicatorKind = "door" | "fire" | "connection";
export type IndicatorState = "on" | "off";

export const INDICATOR_ON_TONE = {
  door: "warning",
  fire: "danger",
  connection: "success",
} as const;

export const DOMAIN_LIGHT_ON = "color/domain/light-on" as const;

export const CALENDAR_CARD_RANGE = "Range#562:1";

export type CalendarCard = {
  range: string;
};

export type EventState = "default" | "error";

export type DomainEvent = {
  name: string;
  date: string;
  time: string;
  state?: EventState;
};

export function pickDomainSurface(q: {
  chartHover?: boolean;
  logCard?: boolean;
  mapPin?: boolean;
  mapScreen?: boolean;
  cabinetCard?: boolean;
  lamp?: boolean;
  scheduleRange?: boolean;
  dateField?: boolean;
}): DomainSurface | null {
  if (q.chartHover) return null;
  if (q.logCard) return "event";
  if (q.mapPin) return "marker";
  if (q.mapScreen) return "map-view";
  if (q.cabinetCard) return "shuno-panel";
  if (q.lamp) return "indicator";
  if (q.scheduleRange) return "calendar-card";
  if (q.dateField) return "date-picker";
  return null;
}
