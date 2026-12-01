/**
 * Контракт Feedback ASUNO / Dominion.
 * Источник: DS_Graphene, 05 Feedback, сентябрь 2026.
 *
 * Сначала вид, потом tone.
 * Notification = overlay после действия.
 * Banner = одно состояние страницы.
 * Event / row.tone / Status / Confirm / Field Error / Graph_Tooltips — не взаимозаменяемы.
 *
 * Selection: ./selection-code-contract.ts
 * Оболочка: ./shell-menu-contract.ts
 * Таблицы: ./table-code-contract.ts
 */

export type FeedbackTone = "info" | "success" | "warning" | "danger";

export type ToastDensity = "default" | "compact";

export type FeedbackKind =
  | "notification"
  | "banner"
  | "event"
  | "confirm"
  | "confirm-danger"
  | "field-error"
  | "status"
  | "row-tone"
  | "graph-tooltip";

/**
 * Overlay после действия. Не блокирует. Не журнал.
 * Close default true. Таймер — код.
 */
export type NotificationProps = {
  tone: FeedbackTone;
  density?: ToastDensity;
  message: string;
  close?: boolean;
};

/**
 * Один page banner в потоке. Не toast, не Event.
 * Close default false. Danger — без close, пока нельзя игнорировать.
 * Кит: один текст phVal. В коде title опционален.
 */
export type BannerProps = {
  tone: FeedbackTone;
  title?: string;
  message: string;
  close?: boolean;
};

export const FEEDBACK_TOKEN = {
  bg: {
    info: "color/bg/info-subtle",
    success: "color/bg/success-subtle",
    warning: "color/bg/warning-subtle",
    danger: "color/bg/danger-subtle",
  },
  status: {
    info: "color/status/info",
    success: "color/status/success",
    warning: "color/status/warning",
    danger: "color/status/danger",
  },
  icon: {
    info: "Icon/status-info",
    success: "Icon/status-success",
    warning: "Icon/status-warning",
    danger: "Icon/status-danger",
  },
} as const;

export const TOAST_WIDTH = 338;
export const BANNER_WIDTH = 800;
export const TOAST_TIMEOUT_MS = 7000;

/** Ситуация для выбора вида. Первое подходящее — как в контракте §2. */
export type FeedbackOccasion =
  | "blocking"
  | "destructive"
  | "field"
  | "telemetry"
  | "journal-row"
  | "log-card"
  | "chart-hover"
  | "page-state"
  | "action-result";

export function pickFeedbackKind(occasion: FeedbackOccasion): FeedbackKind {
  switch (occasion) {
    case "destructive":
      return "confirm-danger";
    case "blocking":
      return "confirm";
    case "field":
      return "field-error";
    case "telemetry":
      return "status";
    case "journal-row":
      return "row-tone";
    case "log-card":
      return "event";
    case "chart-hover":
      return "graph-tooltip";
    case "page-state":
      return "banner";
    case "action-result":
      return "notification";
  }
}

export function bannerAllowsClose(tone: FeedbackTone): boolean {
  return tone !== "danger";
}

export function isBlockingFeedback(kind: FeedbackKind): boolean {
  return kind === "confirm" || kind === "confirm-danger";
}
