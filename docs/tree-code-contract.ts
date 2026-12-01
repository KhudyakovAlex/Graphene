/**
 * Контракт Tree ASUNO / Dominion.
 * Источник: DS_Graphene, 13 Tree, сентябрь 2026.
 *
 * Группа = шапка + слот листьев. Лист отдельно.
 * Expand на Tree_expander. Select на листе. Два уровня.
 */

export const TREE_PANEL = "534:21626";
export const TREE_GROUP = "539:24480";
export const TREE_HEADER = "539:24280";
export const TREE_ITEM = "539:24281";
export const TREE_GUIDE = "538:23996";
export const TREE_EXPANDER = "539:24110";
export const TREE_TOGGLE = "573:1684";
/** Подпись каждой кнопки в ряду — Название её Button_Secondary_S. */
export const TREE_TOGGLE_LABEL = "Название#18:1";
export const TREE_TOGGLE_GAP = 16;
export const TREE_TOGGLE_EXPAND = "Раскрыть все";
export const TREE_TOGGLE_COLLAPSE = "Свернуть все";
export const TREE_ICON_EXPAND = "Icon/expand";
export const TREE_ICON_COLLAPSE = "Icon/Collapse";

export const TREE_ROW_HEIGHT = 44;
export const TREE_PANEL_WIDTH = 360;
export const TREE_GROUP_GAP = 0;
export const TREE_EXPANDER_SIZE = 20;
/** Icon/group и Icon/elektro в дереве. Мастера на доске 09 остаются 24. */
export const TREE_ROW_ICON = 16;
/** Полка шапки на Guide_1 шириной 32. Полка атома листа 44 — 34. */
export const TREE_HEADER_SHELF = 22;
/** Tree_guide, атом листа. На шапке и Guide_0 инстанс сужен до 32. */
export const TREE_GUIDE_ATOM = 44;
export const TREE_LEAF_SHELF = 34;
/** Guide_0 листа. Совпадает с центром Tree_expander по x. */
export const TREE_GUIDE_0_WIDTH = 32;

export const TREE_HEADER_LABEL = "Label#539:24";
export const TREE_ITEM_LABEL = "Label#539:29";
export const TREE_ITEM_GUIDE = "Guide_1#539:35";
export const TREE_ITEM_GUIDE_0 = "Guide_0#570:1";

export const TREE_GROUP_STATES = ["Default", "Disabled"] as const;
/** Крайняя группа: Last=True. Гид шапки Type=Last, вертикаль до полки. */
export const TREE_GROUP_LAST = ["False", "True"] as const;
export const TREE_ITEM_STATES = [
  "Default",
  "Hover",
  "Selected",
  "Focus",
  "Active",
] as const;
export const TREE_GUIDE_TYPES = ["Empty", "Through", "Branch", "Last"] as const;
export const TREE_EXPANDER_TYPES = ["Minus", "Plus"] as const;

export function pickTreeSurface(q: {
  dockItem?: boolean;
  menuSection?: boolean;
  sectionRule?: boolean;
  cabinetDevices?: boolean;
}): "nav" | "menu-group" | "divider" | "tree" | null {
  if (q.dockItem) return "nav";
  if (q.menuSection) return "menu-group";
  if (q.sectionRule) return "divider";
  if (q.cabinetDevices) return "tree";
  return null;
}
