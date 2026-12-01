/**
 * Контракт кнопок Graphene.
 * Источник: DS_Graphene, 01 Button — сеты, геометрия, цвет, интерактивность.
 *
 * Размер — отдельный сет, не ось. У Button_arrow только S и L.
 * Pressed — слово кнопки, не Active дерева.
 *
 * Заливка, первое совпадение: disabled → loading → pressed → hover → default.
 * Pressed не смешивается с Hover. После отпускания при курсоре на кнопке снова Hover.
 * Focus — рамка 2px снаружи, зазор 1px. Может стоять вместе с default, hover и pressed.
 * Disabled и Loading не принимают hover, pressed и focus. Loading — только спиннер.
 * У arrow и windows нет Loading.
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

/** Button_arrow_S и Button_arrow_L. Сета M в файле нет. */
export const ARROW_SIZES: ButtonSize[] = ["s", "l"];

export function buttonSizes(family: ButtonFamily): ButtonSize[] {
  return family === "arrow" ? ARROW_SIZES : ["s", "m", "l"];
}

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
