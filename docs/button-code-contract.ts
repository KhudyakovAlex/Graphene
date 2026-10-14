/**
 * Контракт кнопок ASUNO / Dominion.
 * Источник: DS_Test, 01 Button, октябрь 2026.
 *
 * Размер — отдельный сет, не ось. Pressed — слово кнопки, не Active дерева.
 */

export type ButtonSize = "s" | "m" | "l";

export type ButtonFamily =
  | "primary"
  | "secondary"
  | "text"
  | "danger"
  | "danger-ghost"
  | "icon"
  | "arrow"
  | "windows";

export type ButtonState =
  | "default"
  | "hover"
  | "focus"
  | "disabled"
  | "pressed"
  | "loading";

export type ArrowDirection = "left" | "right" | "up" | "down";

export const BUTTON_STATES_FULL: ButtonState[] = [
  "default",
  "hover",
  "focus",
  "disabled",
  "pressed",
  "loading",
];

export const BUTTON_STATES_NO_LOADING: ButtonState[] = [
  "default",
  "hover",
  "pressed",
  "focus",
  "disabled",
];

/** Button_Primary_M */
export const BUTTON_M_HEIGHT = 34;

export function buttonSetName(family: ButtonFamily, size: ButtonSize): string {
  const suffix = size.toUpperCase();
  switch (family) {
    case "primary":
      return `Button_Primary_${suffix}`;
    case "secondary":
      return `Button_Secondary_${suffix}`;
    case "text":
      return `Button_Text_${suffix}`;
    case "danger":
      return `Button_Danger_${suffix}`;
    case "danger-ghost":
      return `Button_Danger_ghost_${suffix}`;
    case "icon":
      return `Button_icon_${suffix}`;
    case "arrow":
      return `Button_arrow_${suffix}`;
    case "windows":
      return `Button_windows_${suffix}`;
  }
}

export function buttonHasLoading(family: ButtonFamily): boolean {
  return family !== "arrow" && family !== "windows";
}
