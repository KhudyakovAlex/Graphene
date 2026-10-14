/**
 * Контракт таблиц ASUNO / Dominion.
 * Источник: DS_Test, сентябрь 2026.
 *
 * Один набор слотов, три сборки. Не сводить журнал и справочник к шкафам.
 * Контент колонку не растягивает. Ширину меняет только контейнер.
 *
 * Оболочка и меню: ./shell-menu-contract.ts
 * Selection: ./selection-code-contract.ts
 */

export type TableKind = "matrix" | "journal" | "catalog";

export type RowState = "default" | "hover" | "selected";
export type RowTone = "none" | "danger" | "warning" | "info";

export type ColumnWidth =
  | { mode: "fixed"; px: number }
  | { mode: "flex"; grow?: number; minPx: number }
  | { mode: "hug" };

export type HeaderMode = "plain" | "filter";

/** Панель колонки. Ширина = ширина th, не константа 248. */
export type ColumnSettings = {
  sort?: boolean;
  filter?: boolean;
  hide?: boolean;
  /** px, равна колонке. */
  width: number;
};

export const COLUMN_SETTINGS_MIN_WIDTH = 216;

/** Затемнение сцены при Dialog / Confirm. Не часть панели. */
export const OVERLAY_SCRIM_TOKEN = "color/bg/overlay" as const;
export const OVERLAY_SCRIM_ALPHA = 0.8;

export type CellKind =
  | "text"
  | "status"
  | "checkbox"
  | "toggle"
  | "label"
  | "action"
  | "hide";

export type StatusType =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

export type ScheduleLabel = "hand" | "astro" | "yes" | "no";

export type ActionId = "map" | "edit" | "trash";

/** Слоты action_cell в макете: BOOLEAN, hug по видимым иконкам. */
export type ActionCellProps = {
  Toggle?: boolean;
  Map?: boolean;
  Edit?: boolean;
  Trash?: boolean;
};

export type TableColumn = {
  id: string;
  title: string;
  header: HeaderMode;
  width: ColumnWidth;
  cell: CellKind;
  /** Только matrix: подпись рядом с иконкой. Journal всегда false. */
  statusLabel?: boolean;
};

/** Ось State атома Selection. Не путать с RowState. */
export type SelectionState =
  | "default"
  | "hover"
  | "focus"
  | "disabled"
  | "read-only";

export type TableCell =
  | { kind: "text"; value: string }
  | { kind: "status"; type: StatusType; label?: string }
  | { kind: "checkbox"; checked: boolean; state?: SelectionState }
  | { kind: "toggle"; on: boolean; state?: SelectionState }
  | { kind: "label"; name: ScheduleLabel }
  | { kind: "action"; actions: ActionId[] }
  | { kind: "hide" };

export type TableRow = {
  id: string;
  /** catalog / schedule. Matrix не требует. */
  state?: RowState;
  /** Только journal. Matrix и catalog всегда none. */
  tone?: RowTone;
  cells: TableCell[];
};

export type TableModel = {
  kind: TableKind;
  columns: TableColumn[];
  rows: TableRow[];
  /**
   * Нижний фейд скролла (в макете Rectangle 266 / Fade_bottom).
   * Не атом. CSS на scroll-порту. false если empty или контент влезает.
   */
  fade?: boolean;
};

/** Высота строки и шапки, px. */
export const TABLE_ROW_HEIGHT = 40;

/** Горизонтальный паддинг текстовой ячейки, px. */
export const TABLE_CELL_PAD_X = 12;

/** Паддинг checkbox и status без лейбла, px. */
export const TABLE_ICON_PAD_X = 8;

/** Зазор между иконками в action_cell, px. */
export const TABLE_ACTION_GAP = 4;

/** Размер иконки действия, px. */
export const TABLE_ACTION_ICON = 24;

export const JOURNAL_TONE_TOKEN = {
  danger: "color/bg/danger-row",
  warning: "color/bg/warning-row",
  info: "color/bg/info-row",
} as const;

export const JOURNAL_TONE_RGB = {
  danger: "220 69 69",
  warning: "212 160 23",
  info: "43 136 204",
} as const;

export const JOURNAL_TONE_ALPHA = {
  dark: 0.12,
  light: 0.18,
} as const;

/** Текст ячеек Row Error / journal tone=danger. Warning и Info остаются fg/primary. */
export const JOURNAL_ERROR_FG = "color/fg/danger" as const;

/** Высота Fade_bottom, px. В макете Rectangle 266. Не тащить как компонент. */
export const TABLE_FADE_HEIGHT = 48;

/** Цвет непрозрачного края фейда = Plate, не canvas и не сырой #171717. */
export const TABLE_FADE_TOKEN = "color/bg/surface" as const;

/**
 * Scroll — спека системного скроллбара, не Vue-компонент.
 * Макет Default = 4 px overlay. Web hover/active = 8 px (хит мышью).
 */
export const SCROLL_THUMB_WIDTH = 4;
export const SCROLL_THUMB_HOVER_WIDTH = 8;
export const SCROLL_THUMB_DEFAULT_TOKEN = "color/bg/surface-hover" as const;
export const SCROLL_THUMB_ACTIVE_TOKEN = "color/fg/tertiary" as const;

export const COLUMN_RECIPES: Record<string, ColumnWidth> = {
  "matrix.checkbox": { mode: "fixed", px: 40 },
  "matrix.text": { mode: "flex", minPx: 120 },
  "matrix.status": { mode: "flex", minPx: 120 },
  "journal.index": { mode: "fixed", px: 120 },
  "journal.icon": { mode: "fixed", px: 40 },
  "journal.hide": { mode: "fixed", px: 24 },
  "journal.text": { mode: "flex", minPx: 160 },
  "catalog.text": { mode: "flex", minPx: 80 },
  "catalog.toggle": { mode: "flex", minPx: 80 },
  "catalog.action": { mode: "hug" },
  "schedule.name": { mode: "flex", minPx: 160 },
  "schedule.date": { mode: "flex", minPx: 160 },
  "schedule.type": { mode: "fixed", px: 128 },
  "schedule.active": { mode: "fixed", px: 80 },
  "schedule.action": { mode: "hug" },
};

/**
 * Родитель сетки (DS: Data_grid). Не четвёртый TableKind.
 * Kind по-прежнему matrix | journal | catalog и живёт в строках.
 */
/** Display/M в Slot. Текст = Label_Header / Main_Label_Header. */
export const SLOT_TITLE_STYLE = "Display/M" as const;
export const SLOT_TITLE_PAD_TOP = 16;
export const SLOT_TITLE_PAD_BOTTOM = 24;
export const SLOT_TITLE_TOKEN = "color/fg/primary" as const;
export const SLOT_CONTENT_INSET = 16;

/**
 * Хром сетки. title — имя виджета в toolbar, не заголовок страницы.
 * Страница: Header_screen + тот же текст Display/M в Slot App_shell.
 */
export type DataGridChrome = {
  title: string;
  toolbar?: boolean;
  header?: boolean;
  section?: { title: string } | null;
  total?: { label: string; values: string[] } | null;
  empty?: { title: string; supporting: string } | null;
  /** CSS скролл-порта (Fade_bottom). Не DOM-прямоугольник. */
  fade?: boolean;
  filter?: boolean;
  view?: boolean;
  search?: boolean;
};

export type DataGridModel = {
  chrome: DataGridChrome;
  table: TableModel;
};

/**
 * Hover точки графика. Не toast, не Banner, не Event.
 * Осей нет. Якорь — серия, не ячейка.
 */
export type GraphTooltips = {
  value: string;
  series: string;
  phase?: string;
};

/** Макет: value#560:1, series#560:2, phase#560:3 */
export const GRAPH_TOOLTIPS_TEXT = {
  value: "value#560:1",
  series: "series#560:2",
  phase: "phase#560:3",
} as const;

export type DataListItemState =
  | "default"
  | "hover"
  | "selected"
  | "focus"
  | "disabled";

export type DataSurface =
  | "graph-tooltips"
  | "property-list"
  | "data-list"
  | "matrix"
  | "journal"
  | "catalog"
  | "tree";

/** Первое совпадение. Tree — 13, не 06. */
export function pickDataSurface(q: {
  chartHover?: boolean;
  keyValuePairs?: boolean;
  objectListNoColumns?: boolean;
  cabinetSignals?: boolean;
  eventLog?: boolean;
  objectActions?: boolean;
  hierarchy?: boolean;
}): DataSurface | null {
  if (q.chartHover) return "graph-tooltips";
  if (q.keyValuePairs) return "property-list";
  if (q.objectListNoColumns) return "data-list";
  if (q.cabinetSignals) return "matrix";
  if (q.eventLog) return "journal";
  if (q.objectActions) return "catalog";
  if (q.hierarchy) return "tree";
  return null;
}

/** Мастер Cell_Toggle и Cell_Checkbox. Не SCALE-constraints у контрола. */
export const TABLE_CONTROL_CELL = 40;
