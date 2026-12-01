/**
 * Контракт Slider ASUNO / Dominion.
 * Источник: DS_Graphene, 10 Slider, сентябрь 2026.
 *
 * Одно значение. Не два бегунка. Не Field. Не дата.
 * Thumb = Value_indicator · 10. Slider — сет Orientation × State.
 */

export type SliderOrientation = "horizontal" | "vertical";
export type SliderThumbState = "default" | "hover" | "disabled" | "read-only";

export type SliderProps = {
  value: number;
  min: number;
  max: number;
  step?: number;
  orientation?: SliderOrientation;
  disabled?: boolean;
  readOnly?: boolean;
};

/** Кит: State на Value_indicator. Focus — CSS, не сюда. */
export function sliderThumbState(p: {
  disabled?: boolean;
  readOnly?: boolean;
  hover?: boolean;
}): SliderThumbState {
  if (p.disabled) return "disabled";
  if (p.readOnly) return "read-only";
  if (p.hover) return "hover";
  return "default";
}

export const SLIDER_WIDTH = 432;
export const SLIDER_HEIGHT = 24;
export const SLIDER_THUMB = { w: 12, h: 24 } as const;
export const SLIDER_THUMB_VERTICAL = { w: 24, h: 12 } as const;

export function pickSlider(q: {
  date?: boolean;
  exactNumber?: boolean;
  binaryCommand?: boolean;
  approximateRange?: boolean;
}): "date" | "field" | "toggle" | "slider" | null {
  if (q.date) return "date";
  if (q.exactNumber) return "field";
  if (q.binaryCommand) return "toggle";
  if (q.approximateRange) return "slider";
  return null;
}
