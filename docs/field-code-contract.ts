/**
 * Контракт полей.
 * Источник: DS_Graphene, 02 Field.
 *
 * Text filled — отдельная ось. Read-only не Disabled.
 * В State нет Active и Pressed. Колонка Active на доске — повтор Focus.
 */

export type FieldSize = "l" | "m" | "s";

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
  /** BOOLEAN Icon. Имя из 09 Icons, в файле по умолчанию `view`. */
  icon?: string;
};

/** Text_input_L и Select_L с подписью, helper выключен. */
export const FIELD_L_HEIGHT = 64;

/** Text_input_M и Select_M с подписью, helper выключен. */
export const FIELD_M_HEIGHT = 52;

/** Text_input_S и Select_S с подписью, helper выключен. */
export const FIELD_S_HEIGHT = 44;

/** Высота поля Textarea без блока подписи. */
export const FIELD_TEXTAREA_L_HEIGHT = 96;
export const FIELD_TEXTAREA_M_HEIGHT = 72;
export const FIELD_TEXTAREA_S_HEIGHT = 48;

/** Text_input_leftlabel, helper выключен. Ширина поля — остаток после подписи и шага 8. */
export const FIELD_LEFTLABEL_L_WIDTH = 280;
export const FIELD_LEFTLABEL_L_HEIGHT = 40;
export const FIELD_LEFTLABEL_M_WIDTH = 180;
export const FIELD_LEFTLABEL_M_HEIGHT = 32;
export const FIELD_LEFTLABEL_S_WIDTH = 120;
export const FIELD_LEFTLABEL_S_HEIGHT = 24;

/** Text_input_screen_name. */
export const FIELD_SCREEN_NAME_WIDTH = 120;
export const FIELD_SCREEN_NAME_HEIGHT = 25;

export function fieldSetName(kind: FieldKind, size: FieldSize = "m"): string {
  const suffix = size === "l" ? "_L" : size === "s" ? "_S" : "_M";
  if (kind === "screen-name") return "Text_input_screen_name";
  if (kind === "text-leftlabel") return `Text_input_leftlabel${suffix}`;
  if (kind === "textarea") return `Textarea${suffix}`;
  if (kind === "select") return `Select${suffix}`;
  return `Text_input${suffix}`;
}
