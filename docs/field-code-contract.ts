/**
 * Контракт полей ASUNO / Dominion.
 * Источник: DS_Test, 02 Field, октябрь 2026.
 *
 * Text filled — отдельная ось. Read-only не Disabled. Pressed на поле нет.
 */

export type FieldSize = "m" | "s";

export type FieldKind =
  | "text"
  | "text-leftlabel"
  | "screen-name"
  | "textarea"
  | "select";

export type FieldState =
  | "default"
  | "disabled"
  | "error"
  | "hover"
  | "focus"
  | "error-focus"
  | "read-only";

export type FieldProps = {
  kind: FieldKind;
  size?: FieldSize;
  state?: FieldState;
  filled?: boolean;
  label?: string;
  value?: string;
  placeholder?: string;
  helper?: string;
  required?: boolean;
};

/** Text_input с лейблом. */
export const FIELD_M_HEIGHT = 57;

export function fieldSetName(kind: FieldKind, size: FieldSize = "m"): string {
  if (kind === "screen-name") return "Text_input_screen_name";
  if (kind === "text-leftlabel") return "Text_input_leftlabel_S";
  if (kind === "textarea") return size === "s" ? "Textarea_S" : "Textarea";
  if (kind === "select") return size === "s" ? "Select_S" : "Select";
  return size === "s" ? "Text_input_S" : "Text_input";
}
