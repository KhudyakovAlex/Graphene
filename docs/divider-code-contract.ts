/**
 * Контракт Divider ASUNO / Dominion.
 * Источник: DS_Graphene, 11 Divider, сентябрь 2026.
 *
 * Divider — сет Orientation. 1 px color/border/subtle.
 * Не Field, не Tree_guide, не Cell.
 */

export type DividerOrientation = "horizontal" | "vertical";

export type DividerProps = {
  orientation?: DividerOrientation;
  decorative?: boolean;
};

export const DIVIDER_H = { w: 432, h: 1 } as const;
export const DIVIDER_V = { w: 1, h: 240 } as const;
export const DIVIDER_STROKE = 1;

export function pickDivider(q: {
  fieldChrome?: boolean;
  treeGuide?: boolean;
  tableStroke?: boolean;
  verticalSplit?: boolean;
  sectionBreak?: boolean;
}): "field" | "tree" | "cell" | "divider-v" | "divider-h" | null {
  if (q.fieldChrome) return "field";
  if (q.treeGuide) return "tree";
  if (q.tableStroke) return "cell";
  if (q.verticalSplit) return "divider-v";
  if (q.sectionBreak) return "divider-h";
  return null;
}

export function dividerA11y(decorative?: boolean): {
  role?: "separator";
  "aria-hidden"?: true;
} {
  if (decorative) return { "aria-hidden": true };
  return { role: "separator" };
}
