/**
 * Контракт Selection ASUNO / Dominion.
 * Источник: DS_Graphene, 03 Selection, сентябрь 2026.
 *
 * Атом = контроль без лейбла. Read-only ≠ Disabled.
 * Toggle_item — контроль. Toggle_switch только внутри.
 * Indeterminate не ось Checkbox.
 *
 * Таблицы: ./table-code-contract.ts
 * Оболочка: ./shell-menu-contract.ts
 */

export type SelectionKind = "checkbox" | "radio" | "toggle" | "switcher";

/** Radio 16 = Radio-button_16. Radio 24 = Radio-button_24. Один API. */
export type RadioSize = 16 | 24;

/**
 * Ось State в ките.
 * Не путать с Selected / Toggled.
 */
export type SelectionState =
  | "default"
  | "hover"
  | "focus"
  | "disabled"
  | "read-only";

/** Checkbox / Radio. Макет Selected=Unchecked|Checked. */
export type SelectedValue = boolean;

/** Toggle_item / Toggle_switch. Макет Toggled=False|True. */
export type ToggledValue = boolean;

/**
 * Состояние интеракции. read-only и disabled взаимно исключают.
 * Не два булева сразу.
 */
export function isOperable(state: SelectionState | undefined): boolean {
  return state !== "disabled" && state !== "read-only";
}

export type SelectionControl = {
  kind: SelectionKind;
  /** selected у checkbox/radio, on у toggle, selected у switcher. */
  value: boolean;
  state?: SelectionState;
  /** Только radio. */
  size?: RadioSize;
};

/**
 * Подпись снаружи атома.
 * Required — * у лейбла, не State.
 * Error — на группе, не на 20 px.
 */
export type SelectionGroup = {
  label: string;
  helper?: string;
  required?: boolean;
  error?: boolean;
  items: SelectionControl[];
};

export type CheckboxProps = {
  selected: SelectedValue;
  state?: SelectionState;
};

export type RadioProps = {
  selected: SelectedValue;
  state?: SelectionState;
  size?: RadioSize;
};

/**
 * В проде рисуют Toggle_item.
 * Вложенный Toggle_switch получает тот же state.
 */
export type ToggleItemProps = {
  on: ToggledValue;
  state?: SelectionState;
};

/** Не публиковать без Toggle_item. */
export type ToggleSwitchProps = ToggleItemProps;

export type SwitcherItemProps = {
  selected: boolean;
  state?: Exclude<SelectionState, "read-only">;
  label: string;
  icon?: boolean;
};

export const CHECKBOX_SIZE = 20;
export const RADIO_24_OVAL = 20;
export const RADIO_24_DOT = 10;
export const TOGGLE_ITEM_SIZE = { w: 28, h: 16 } as const;
export const TOGGLE_SWITCH_SIZE = 12;
export const FOCUS_RING_PX = 2;

export const SELECTION_TOKEN = {
  checkboxMark: "color/fg/primary",
  radioDot: "color/fg/primary",
  toggleOn: "color/status/success",
  toggleOnHover: "color/status/success_hover",
  switcherOff: "color/bg/selected",
  surfaceReadonly: "color/bg/disabled",
  markReadonly: "color/fg/tertiary",
  markDisabled: "color/fg/disabled",
  borderDefault: "color/border/default",
  borderSubtle: "color/border/subtle",
  hoverFill: "color/bg/surface-hover",
} as const;
