/**
 * Контракт DatePicker ASUNO / Dominion.
 * Источник: DS_Graphene, 12 DatePicker · Calendar, сентябрь 2026.
 *
 * Text_input + calendar icon + один месяц. Без часов.
 * Не Field kind. Calendar Card — та же доска, не тот же компонент.
 * День = Day_Building_Blocks · 12. State Enabled… Open#534:2.
 */

export type DatePickerProps = {
  value?: string;
  open?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
};

export const DATEPICKER_WIDTH = 328;
export const DATEPICKER_FIELD_WIDTH = 280;
export const DATEPICKER_OPEN = "Open#534:2";
export const DATEPICKER_ICON = "12:3178";
export const DATEPICKER_DATE_FORMAT = "ДД.ММ.ГГГГ";
export const CALENDAR_CARD_RANGE = "Range#562:1";
export const DATEPICKER_DAY_STATES = [
  "Enabled",
  "Hovered",
  "Focused",
  "Pressed",
  "Disabled",
] as const;

export function pickDateSurface(q: {
  scheduleRange?: boolean;
  memorableOnly?: boolean;
  formCalendar?: boolean;
  approximateNumber?: boolean;
}): "card" | "field" | "datepicker" | "slider" | null {
  if (q.scheduleRange) return "card";
  if (q.memorableOnly) return "field";
  if (q.formCalendar) return "datepicker";
  if (q.approximateNumber) return "slider";
  return null;
}
