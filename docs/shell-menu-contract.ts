/**
 * Контракт оболочки и меню ASUNO / Dominion.
 * Источник: DS_Graphene, сентябрь 2026.
 *
 * Имена = компоненты кита. --color-* канон.
 * g-* в проде — только мост: --g-bg-base: var(--color-bg-canvas).
 *
 * Таблицы: table-code-contract.ts (три TableKind, не здесь).
 * Selection: selection-code-contract.ts.
 */

export type ShellWidth = 1920 | 1440 | 1280;

export type HeaderScreenType = "single" | "more";

export type MenuDensity = "expanded" | "collapsed";

/** Menu_toggle. View=List | View=Grid. Default List. */
export type MenuToggleView = "list" | "grid";

/** Ось State. Pressed — пока зажат, не текущий маршрут. */
export type MenuNavState = "default" | "hover" | "focus" | "pressed" | "disabled";

/** Menu_list_item_L / M / S. Одинаковый State. Active — пункт меню, не Pressed кнопки. */
export type MenuListState = "default" | "hover" | "focus" | "disabled" | "active";

/** Слот App_shell. Не путать с TableKind. */
export type ShellContentKind =
  | "table_matrix"
  | "table_journal"
  | "table_catalog"
  | "data_grid"
  | "map_view"
  | "shuno_panel"
  | "tree_panel";

/** Login_form не живёт в App_shell: нет Dock. */
export type AuthView = "login";

export type AppShell = {
  width: ShellWidth;
  /** TEXT Title#516:4 / #516:5 / #516:6. Тот же текст, что Header_screen. */
  title: string;
  header?: boolean;
  dock?: boolean;
  screenHeader?: boolean;
  slot?: boolean;
  headerScreen: HeaderScreenType;
  content: ShellContentKind;
};

export type MenuNavItem = {
  id: string;
  label: string;
  /** INSTANCE_SWAP Icon#516:16. Не Light-on — он только на карте. */
  icon: string;
  state?: MenuNavState;
};

export type MenuGroup = {
  id: string;
  /** TEXT Title#516:25 */
  title: string;
  /** BOOLEAN Heading#529:1. false = группа без своего заголовка. */
  heading?: boolean;
  /** Максимум 3 пункта. Лишние — второй Menu_group, heading: false. */
  items: MenuNavItem[];
};

export type MenuUser = {
  /** TEXT Name#520:1 */
  name: string;
};

export type MenuClock = {
  /** TEXT Time_main#520:2 */
  time: string;
  /** TEXT seconds#523:1 */
  seconds?: string;
  /** TEXT Date#520:3 */
  date: string;
  /** TEXT Zone#520:4 */
  zone: string;
};

export type MenuLayouts = {
  /** TEXT Title#520:5 */
  title: string;
  /** TEXT Current#520:6 */
  current: string;
  /** TEXT Extra#520:7 */
  extra?: string;
};

export type MenuVersion = {
  /** TEXT Product#530:1 */
  product: string;
  /** TEXT Build#530:2 */
  build: string;
  /** Группа Logo под Build. Не слот: знак AWADA, color/fg/secondary, 96×9.29. */
};

export type MenuPanels = {
  /** TEXT Title#536:3. Заголовок всей средней колонки, на одной линии с Menu_toggle. */
  title: string;
  /** VARIANT Density. List toggle = expanded, Grid toggle = collapsed. */
  density?: MenuDensity;
  groups: MenuGroup[];
};

export type MenuToggle = {
  /** VARIANT View. Меняет Menu_panels.density, не ширину дока. */
  view: MenuToggleView;
};

export type MenuMain = {
  user: MenuUser;
  clock: MenuClock;
  panels: MenuPanels;
  layouts: MenuLayouts;
  version: MenuVersion;
};

/** Блоки, которые нельзя снять при поджимании. Порядок = Menu_main. */
export const MENU_REQUIRED = [
  "user",
  "clock",
  "panels",
  "layouts",
  "version",
] as const;

export type MenuRequiredBlock = (typeof MENU_REQUIRED)[number];

/**
 * Сжатие по высоте (док 1028). Сверху и снизу фикс, режется только середина.
 * 1 panels.scroll → 2 group collapsed → 3 heading off.
 * Пункты и блоки не удалять.
 */
export const MENU_HEIGHT_COMPRESS = [
  "panels.scroll",
  "group.density.collapsed",
  "group.heading.false",
] as const;

/** Ширина дока = hug даты и времени + горизонтальный pad. Не 56 и не Dock_rail. */
export function dockWidthFromClock(clockColumnPx: number): number {
  return clockColumnPx + 8 + 8;
}

export type TreeGuideType = "empty" | "through" | "branch" | "last";

export type TreeRole = "group" | "leaf";
export type TreeOpen = "true" | "false";
export type TreeGroupState = "default" | "disabled";
export type TreeLeafState =
  | "default"
  | "hover"
  | "selected"
  | "focus"
  | "active";
export type TreeExpanderState = "default" | "hover" | "focus" | "active";
export type TreeState = TreeGroupState | TreeLeafState;

export type TreeItem = {
  /** TEXT. Group = Label#539:24, Leaf = Label#539:29 */
  label: string;
  /** VARIANT Role. Group = Icon/group + expander, Leaf = Icon/elektro. */
  role?: TreeRole;
  /** VARIANT Open. true = Minus (−), false = Plus (+). На Leaf не видно. */
  open?: boolean;
  /** Group: default|disabled. Leaf: default|hover|selected|focus|active. */
  state?: TreeState;
  /** Группа = Icon/group, лист = Icon/elektro. Не Light-on. */
  icon?: string;
  /** 0 группа, 1 лист. Третьего уровня нет. */
  depth?: 0 | 1;
  /** BOOLEAN Guide_1#539:2. Группа — false. */
  guide1?: TreeGuideType | false;
};

export type TreePanel = {
  items: TreeItem[];
};

export type DatePicker = {
  label?: string;
  value?: string;
  /** BOOLEAN Open#534:2 */
  open?: boolean;
};

export const SHELL_HEIGHT = 1080;
export const SHELL_HEADER_HEIGHT = 36;
export const SHELL_BODY_PAD = 8;
export const SHELL_BODY_GAP = 8;

/** Высота дока в Body: 1080 − 36 − 8 − 8 = 1028. */
export const DOCK_VIEWPORT_HEIGHT = 1028;

/** Минимум дока = hug даты/времени + pad. Сейчас ≈ 134. Default остаётся 202. */
export const DOCK_WIDTH_FROM_CLOCK = true;

/** Pad Menu_main. Колонка default 186, на минимуме = hug часов. */
export const MENU_PAD = { top: 4, right: 8, bottom: 8, left: 8 } as const;
export const MENU_GAP = 8;

export const MENU_GROUP_SLOTS = 3;
export const MENU_NAV_COLLAPSED = 34;
export const MENU_NAV_EXPANDED_H = 28;

export const TREE_ITEM_HEIGHT = 44;
export const TREE_ITEM_PAD = [8, 28, 48] as const;

export const SLOT_TITLE_STYLE = "Display/M" as const;
export const SLOT_TITLE_PAD_TOP = 16;
export const SLOT_TITLE_PAD_BOTTOM = 24;
export const SLOT_CONTENT_INSET = 16;
export const SLOT_TITLE_TOKEN = "color/fg/primary" as const;

/** Подсветка ::selection нередактируемого текста. */
export const TEXT_SELECTION_BG = "color/bg/brand-hover" as const;
export const TEXT_SELECTION_FG = "color/fg/on-brand" as const;

export const MENU_NAV_STROKE_TOKEN = "color/border/muted" as const;
export const MENU_NAV_SURFACE_TOKEN = "color/bg/surface" as const;
export const MENU_NAV_HOVER_TOKEN = "color/bg/surface-hover" as const;
/** Pressed. В файле State=Pressed, color/bg/surface-pressed. */
export const MENU_NAV_PRESSED_TOKEN = "color/bg/surface-pressed" as const;
export const MENU_NAV_DISABLED_FG = "color/fg/disabled" as const;

export const OVERLAY_SCRIM_TOKEN = "color/bg/overlay" as const;

/** Канон CSS. g-* не писать в новые экраны. */
export const CSS_CANON_PREFIX = "--color-" as const;

/**
 * Мост для старого g-kit, не источник правды.
 * --g-bg-base: var(--color-bg-canvas);
 */
export const CSS_LEGACY_BRIDGE: Record<string, string> = {
  "--g-bg-base": "var(--color-bg-canvas)",
};

export function shellPlateWidth(shell: ShellWidth, dock: number): number {
  return shell - SHELL_BODY_PAD - dock - SHELL_BODY_GAP - SHELL_BODY_PAD;
}

export const DOCK_DEFAULT_WIDTH = 202;
export const DOCK_DEFAULT_COLUMN = 186;

export const SHELL_DOCK: Record<
  ShellWidth,
  { kind: "menu_main"; width: "default" | "min" }
> = {
  1920: { kind: "menu_main", width: "default" },
  1440: { kind: "menu_main", width: "default" },
  1280: { kind: "menu_main", width: "min" },
};

export const CONTENT_COMPONENT = {
  table_matrix: "Table_matrix",
  table_journal: "Table_journal",
  table_catalog: "Table_catalog",
  data_grid: "Data_grid",
  map_view: "Map_view",
  shuno_panel: "SHUNO_panel",
  tree_panel: "Tree_panel",
} as const;

export const KIT_SLOTS = {
  "App_shell/1920.Title": "Title#516:4",
  "App_shell/1920.Content": "Content#514:1",
  "App_shell/1440.Title": "Title#516:5",
  "App_shell/1440.Content": "Content#514:2",
  "App_shell/1280.Title": "Title#516:6",
  "App_shell/1280.Content": "Content#514:3",
  "Menu_nav_item.Label": "Label#516:7",
  "Menu_nav_item.Icon": "Icon#516:16",
  "Menu_group.Title": "Title#516:25",
  "Menu_group.Heading": "Heading#529:1",
  "Menu_panels.Title": "Title#536:3",
  "Menu_toggle.View": "View",
  "Menu_user.Name": "Name#520:1",
  "Menu_clock.Time": "Time_main#520:2",
  "Menu_clock.Seconds": "seconds#523:1",
  "Menu_clock.Date": "Date#520:3",
  "Menu_clock.Zone": "Zone#520:4",
  "Menu_layouts.Title": "Title#520:5",
  "Menu_layouts.Current": "Current#520:6",
  "Menu_layouts.Extra": "Extra#520:7",
  "Menu_version.Product": "Product#530:1",
  "Menu_version.Build": "Build#530:2",
  "Tree_item_Group.Open": "Open",
  "Tree_item_Group.State": "State",
  "Tree_item_Group_Header.Label": "Label#539:24",
  "Tree_item_Group.Label": "Label#539:24",
  "Tree_item.Label": "Label#539:29",
  "Tree_item.State": "State",
  "Tree_item.Guide_1": "Guide_1#539:35",
  "Tree_guide.Type": "Type",
  "Tree_expander.Type": "Type",
  "Tree_expander.State": "State",
  "DatePicker.Open": "Open#534:2",
} as const;
