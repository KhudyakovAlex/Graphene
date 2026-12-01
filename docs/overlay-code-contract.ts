/**
 * Контракт Overlay ASUNO / Dominion.
 * Источник: DS_Graphene, 07 Overlay, сентябрь 2026.
 *
 * Popover ≠ Dialog ≠ Confirm ≠ Form.
 * Scrim — сцена, не панель. Панель 452.
 *
 * Feedback: ./feedback-code-contract.ts
 * Оболочка / Login: ./shell-menu-contract.ts
 * Таблицы / Column_settings: ./table-code-contract.ts
 */

export type OverlayKind =
  | "popover"
  | "dialog"
  | "confirm"
  | "confirm-danger"
  | "form";

export const OVERLAY_PANEL_WIDTH = 452;
export const OVERLAY_SCRIM_TOKEN = "color/bg/overlay" as const;
export const OVERLAY_SCRIM_ALPHA = 0.8;
export const OVERLAY_PANEL_TOKEN = "color/bg/surface" as const;

/** Слоты панели. Close у Confirm_Danger default false. */
export type OverlayPanelProps = {
  title: string;
  body: string;
  close?: boolean;
  cancel?: boolean;
  action?: boolean;
};

export type OverlayOccasion = {
  chartHover?: boolean;
  controlHint?: boolean;
  anchoredNoBlock?: boolean;
  columnFilter?: boolean;
  datePanel?: boolean;
  hasFields?: boolean;
  reversibleQuestion?: boolean;
  irreversible?: boolean;
  infoTask?: boolean;
};

/**
 * Первое совпадение.
 * Graph_Tooltips / Column_settings / DatePicker / Login — не OverlayKind.
 */
export function pickOverlayKind(q: OverlayOccasion): OverlayKind | null {
  if (q.chartHover || q.controlHint) return null;
  if (q.anchoredNoBlock) return "popover";
  if (q.columnFilter || q.datePanel) return null;
  if (q.hasFields) return "form";
  if (q.irreversible) return "confirm-danger";
  if (q.reversibleQuestion) return "confirm";
  if (q.infoTask) return "dialog";
  return null;
}

export function overlayAllowsScrimDismiss(kind: OverlayKind): boolean {
  return kind === "dialog" || kind === "confirm" || kind === "form";
}

export function overlayShowsClose(kind: OverlayKind): boolean {
  return kind !== "confirm-danger" && kind !== "popover";
}

export function isBlockingOverlay(kind: OverlayKind): boolean {
  return kind !== "popover";
}
