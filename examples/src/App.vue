<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import logoUrl from "./assets/graphene-logo.svg";
import kitVersionFile from "../../VERSION?raw";
import Button from "../../src/components/Button.vue";
import Field from "../../src/components/Field.vue";
import SelectMenu from "../../src/components/SelectMenu.vue";
import Checkbox from "../../src/components/Checkbox.vue";
import Radio from "../../src/components/Radio.vue";
import ToggleItem from "../../src/components/ToggleItem.vue";
import SwitcherItems from "../../src/components/SwitcherItems.vue";
import LinkText from "../../src/components/LinkText.vue";
import HorizontalTab from "../../src/components/HorizontalTab.vue";
import MenuListItem from "../../src/components/MenuListItem.vue";
import MenuNavItem from "../../src/components/MenuNavItem.vue";
import MenuToggle from "../../src/components/MenuToggle.vue";
import MenuGroup from "../../src/components/MenuGroup.vue";
import MenuPanels from "../../src/components/MenuPanels.vue";
import MenuUser from "../../src/components/MenuUser.vue";
import MenuClock from "../../src/components/MenuClock.vue";
import MenuLayouts from "../../src/components/MenuLayouts.vue";
import MenuVersion from "../../src/components/MenuVersion.vue";
import MenuMain from "../../src/components/MenuMain.vue";
import Notification from "../../src/components/Notification.vue";
import Banner from "../../src/components/Banner.vue";
import StatusMark from "../../src/components/StatusMark.vue";
import LabelS from "../../src/components/LabelS.vue";
import DataTable, { type TableColumn, type TableRow } from "../../src/components/DataTable.vue";
import DataGrid from "../../src/components/DataGrid.vue";
import DataList, { type DataListEntry } from "../../src/components/DataList.vue";
import DataListItem from "../../src/components/DataListItem.vue";
import PropertyList from "../../src/components/PropertyList.vue";
import PropertyRow from "../../src/components/PropertyRow.vue";
import GraphTooltip from "../../src/components/GraphTooltip.vue";
import ColumnSettings from "../../src/components/ColumnSettings.vue";
import OverlayPanel from "../../src/components/OverlayPanel.vue";
import Popover from "../../src/components/Popover.vue";
import CtxOption from "../../src/components/CtxOption.vue";
import AiOptionMenu from "../../src/components/AiOptionMenu.vue";
import EventCard from "../../src/components/EventCard.vue";
import Marker from "../../src/components/Marker.vue";
import Slider from "../../src/components/Slider.vue";
import Divider from "../../src/components/Divider.vue";
import DatePicker from "../../src/components/DatePicker.vue";
import CalendarCard from "../../src/components/CalendarCard.vue";
import Month from "../../src/components/Month.vue";
import DayCell from "../../src/components/DayCell.vue";
import TreePanel, { type TreeExpanderState, type TreeGroup } from "../../src/components/TreePanel.vue";
import AppShell from "../../src/components/AppShell.vue";
import HeaderScreen from "../../src/components/HeaderScreen.vue";
import LabelHeader from "../../src/components/LabelHeader.vue";
import LoginForm from "../../src/components/LoginForm.vue";
import Icon from "../../src/components/Icon.vue";
import { iconAliases, iconNames, icons, type IconName } from "../../src/components/icons";

type ButtonFamily = "primary" | "secondary" | "text" | "danger" | "danger-ghost" | "icon" | "arrow" | "windows";
type ButtonSize = "s" | "m" | "l";
type ButtonState = "default" | "hover" | "pressed" | "focus" | "disabled" | "loading";
type FieldKind = "text" | "text-leftlabel" | "textarea" | "select";
type SelectionState = "default" | "hover" | "focus" | "disabled" | "read-only";
type SwitcherState = "default" | "hover" | "focus" | "disabled";

const kitVersion = kitVersionFile.trim();
const theme = ref<"light" | "dark">("dark");
const route = ref(window.location.hash || "#home");
const liveField = ref<Record<string, string>>({});
const liveCheck = ref(false);
const liveRadio16 = ref(false);
const liveRadio24 = ref(false);
const liveToggle = ref(false);
const liveSwitcher = ref(false);
const liveSwitcherIcon = ref(false);
const liveTab = ref("one");
const liveList = ref<Record<"s" | "m" | "l", string>>({ l: "", m: "", s: "" });
const listDemo = ["one", "two", "three"];
const liveView = ref<"list" | "grid">("list");
const livePanels = ref<"expanded" | "collapsed">("expanded");
const liveDock = ref<"expanded" | "collapsed">("expanded");
const formName = ref("");
const formCode = ref("");
const ctxCopy = {
  title: "Пластины · Расклады",
  sub: "Мониторинг 24 пластин · 3 аномалии",
} as const;
const popoverRows: {
  name: string;
  title?: string;
  body?: string;
  icon?: IconName;
  actions?: string[];
}[][] = [
  [
    {
      name: "Рецепт · InstallApp",
      icon: "download",
      title: "Установите приложение",
      body: "Для удобного доступа к системе управления освещением установите приложение.",
      actions: ["Windows", "Linux", "Android"],
    },
    {
      name: "Header · Body · Actions",
      icon: "download",
      title: "Заголовок",
      body: "Вспомогательный текст",
      actions: ["Кнопка", "Кнопка", "Кнопка"],
    },
    { name: "Actions", actions: ["Кнопка", "Кнопка", "Кнопка"] },
    { name: "Body", body: "Вспомогательный текст" },
  ],
  [
    { name: "Body · Actions", body: "Вспомогательный текст", actions: ["Кнопка", "Кнопка", "Кнопка"] },
    { name: "Header", icon: "download", title: "Заголовок" },
    { name: "Header · Actions", icon: "download", title: "Заголовок", actions: ["Кнопка", "Кнопка", "Кнопка"] },
    { name: "Header · Body", icon: "download", title: "Заголовок", body: "Вспомогательный текст" },
  ],
];
const liveSlider = ref(30);
const liveSliderVertical = ref(70);
const liveDate = ref("14.05.2026");
const liveDateOpen = ref(true);
const cardStart = ref("23.03.2026");
const cardEnd = ref("12.04.2026");
const daySpecimens: Array<{
  name: string;
  label: string;
  type?: "default" | "today" | "range";
  preview?: "enabled" | "hovered" | "focused" | "pressed";
  disabled?: boolean;
  weekday?: boolean;
}> = [
  { name: "Enabled", label: "1", preview: "enabled" },
  { name: "Weekday", label: "1", preview: "enabled", weekday: true },
  { name: "Today", label: "14", type: "today", preview: "enabled" },
  { name: "Range", label: "24", type: "range", preview: "enabled" },
  { name: "Range · Weekday", label: "28", type: "range", preview: "enabled", weekday: true },
  { name: "Hovered", label: "1", preview: "hovered" },
  { name: "Hovered · Weekday", label: "1", preview: "hovered", weekday: true },
  { name: "Hovered · Today", label: "14", type: "today", preview: "hovered" },
  { name: "Hovered · Range", label: "24", type: "range", preview: "hovered" },
  { name: "Focused", label: "1", preview: "focused" },
  { name: "Focused · Today", label: "14", type: "today", preview: "focused" },
  { name: "Focused · Range", label: "24", type: "range", preview: "focused" },
  { name: "Pressed", label: "23", preview: "pressed" },
  { name: "Pressed · Weekday", label: "1", preview: "pressed", weekday: true },
  { name: "Pressed · Today", label: "14", type: "today", preview: "pressed" },
  { name: "Pressed · Range", label: "12", type: "range", preview: "pressed" },
  { name: "Pressed · Range · Weekday", label: "12", type: "range", preview: "pressed", weekday: true },
  { name: "Disabled", label: "1", disabled: true },
  { name: "Disabled · Weekday", label: "1", disabled: true, weekday: true },
  { name: "Disabled · Today", label: "14", type: "today", disabled: true },
  { name: "Disabled · Range", label: "24", type: "range", disabled: true },
];
const treeGroups = ref<TreeGroup[]>([
  {
    id: "p2288",
    label: "P-2288",
    open: true,
    items: [
      { id: "10707", label: "10707", state: "selected" },
      { id: "shko2", label: "ЩКО-2" },
    ],
  },
  {
    id: "p2600",
    label: "P-2600",
    open: false,
    items: [
      { id: "2601", label: "ШУНО-2601" },
    ],
  },
]);
function onTreeToggle(id: string) {
  const g = treeGroups.value.find((item) => item.id === id || item.label === id);
  if (g && !g.disabled) g.open = !g.open;
}
function onTreeSelect(id: string) {
  for (const g of treeGroups.value) {
    for (const leaf of g.items) {
      leaf.state = leaf.id === id || leaf.label === id ? "selected" : undefined;
    }
  }
}
function setAllTreeOpen(open: boolean) {
  for (const g of treeGroups.value) {
    if (!g.disabled) g.open = open;
  }
}
const treeLeafStates = ["default", "hover", "selected", "focus", "active"] as const;
const treeExpanderStates = ["default", "hover", "focus", "active"] as const;
function treeLeaves(
  prefix: string,
  leaf?: { state?: "selected"; preview?: "default" | "hover" | "focus" | "active" },
): TreeGroup["items"] {
  return [
    { id: `${prefix}-10707`, label: "10707", state: leaf?.state, preview: leaf?.preview },
    { id: `${prefix}-shko`, label: "ЩКО-2" },
  ];
}
function leafSpec(state: (typeof treeLeafStates)[number]) {
  if (state === "selected") return { state: "selected" as const, preview: "default" as const };
  return { preview: state };
}
const treeGroupSpecs: { name: string; groups: TreeGroup[] }[] = [
  {
    name: "Open · Default",
    groups: [
      { id: "g-open", label: "P-2288", open: true, items: treeLeaves("g-open") },
      { id: "g-open-next", label: "P-2600", open: false, items: treeLeaves("g-open-next") },
    ],
  },
  {
    name: "Closed · Default",
    groups: [
      { id: "g-closed", label: "P-2288", open: false, items: treeLeaves("g-closed") },
      { id: "g-closed-next", label: "P-2600", open: false, items: treeLeaves("g-closed-next") },
    ],
  },
  {
    name: "Open · Disabled",
    groups: [
      { id: "g-dis", label: "P-2288", open: true, disabled: true, items: treeLeaves("g-dis") },
      { id: "g-dis-next", label: "P-2600", open: false, items: treeLeaves("g-dis-next") },
    ],
  },
  {
    name: "Closed · Disabled",
    groups: [
      { id: "g-dis-closed", label: "P-2288", open: false, disabled: true, items: treeLeaves("g-dis-closed") },
      { id: "g-dis-closed-next", label: "P-2600", open: false, items: treeLeaves("g-dis-closed-next") },
    ],
  },
  {
    name: "Last · Open",
    groups: [{ id: "g-last-open", label: "P-2600", open: true, items: treeLeaves("g-last-open") }],
  },
  {
    name: "Last · Closed",
    groups: [{ id: "g-last-closed", label: "P-2600", open: false, items: treeLeaves("g-last-closed") }],
  },
  {
    name: "Last · Open · Disabled",
    groups: [{ id: "g-last-dis", label: "P-2600", open: true, disabled: true, items: treeLeaves("g-last-dis") }],
  },
  {
    name: "Last · Closed · Disabled",
    groups: [{ id: "g-last-dis-closed", label: "P-2600", open: false, disabled: true, items: treeLeaves("g-last-dis-closed") }],
  },
];
const treeItemSpecs: { name: string; groups: TreeGroup[] }[] = treeLeafStates.map((state) => ({
  name: state,
  groups: [
    { id: `item-${state}`, label: "P-2288", open: true, items: treeLeaves(`item-${state}`, leafSpec(state)) },
    { id: `item-${state}-next`, label: "P-2600", open: false, items: treeLeaves(`item-${state}-next`) },
  ],
}));
const treeExpanderSpecs: { type: "Minus" | "Plus"; state: TreeExpanderState; groups: TreeGroup[] }[] =
  (["Minus", "Plus"] as const).flatMap((type) =>
    treeExpanderStates.map((state) => ({
      type,
      state,
      groups: [
        {
          id: `exp-${type}-${state}`,
          label: "P-2288",
          open: type === "Minus",
          expanderPreview: state,
          items: treeLeaves(`exp-${type}-${state}`),
        },
      ],
    })),
  );
const loginUser = ref("");
const loginPass = ref("");
const selectOptions = ["Input text", "Option two", "Option three"];
const matrixColumns: TableColumn[] = [
  { id: "sel", title: "", header: "plain", width: { mode: "fixed", px: 40 }, cell: "checkbox" },
  { id: "name", title: "Название", header: "filter", width: { mode: "flex", minPx: 140 }, cell: "text" },
  { id: "mode", title: "Режим управления", header: "filter", width: { mode: "flex", minPx: 140 }, cell: "text" },
  { id: "conn", title: "Связь", header: "filter", width: { mode: "flex", minPx: 140 }, cell: "status", statusLabel: true },
  { id: "door", title: "Дверь", header: "filter", width: { mode: "flex", minPx: 140 }, cell: "status", statusLabel: true },
];
const matrixRows = ref<TableRow[]>([
  { id: "m1", cells: [{ kind: "checkbox", checked: true }, { kind: "text", value: "ШУНО-01 · Проспект Ленина" }, { kind: "text", value: "Автоматический" }, { kind: "status", type: "success", label: "Норма" }, { kind: "status", type: "neutral", label: "Закрыта" }] },
  { id: "m2", cells: [{ kind: "checkbox", checked: false }, { kind: "text", value: "ШУНО-02 · Южный участок" }, { kind: "text", value: "Ручной" }, { kind: "status", type: "warning", label: "Ниже нормы" }, { kind: "status", type: "danger", label: "Авария" }] },
]);
const journalColumns = ref<TableColumn[]>([
  { id: "num", title: "№", header: "filter", settings: false, width: { mode: "fixed", px: 120 }, cell: "text" },
  { id: "st", title: "", header: "plain", width: { mode: "fixed", px: 40 }, cell: "status" },
  { id: "time", title: "Время", header: "filter", width: { mode: "flex", minPx: 160 }, cell: "text", sort: "desc", filtered: true, active: true },
  { id: "msg", title: "Событие", header: "filter", width: { mode: "flex", minPx: 200 }, cell: "text", sort: "asc" },
  { id: "extra", title: "Доп.", header: "filter", width: { mode: "fixed", px: 140 }, cell: "text", hidden: true },
]);
const journalRows: TableRow[] = [
  { id: "j1", tone: "danger", cells: [{ kind: "text", value: "125" }, { kind: "status", type: "danger" }, { kind: "text", value: "06.02.26 15:40:25" }, { kind: "text", value: "Нет связи с ШУНО-02" }, { kind: "text", value: "ШУНО-02" }] },
  { id: "j2", tone: "warning", cells: [{ kind: "text", value: "124" }, { kind: "status", type: "warning" }, { kind: "text", value: "06.02.26 15:32:10" }, { kind: "text", value: "Напряжение ниже нормы" }, { kind: "text", value: "Сеть" }] },
  { id: "j3", tone: "info", cells: [{ kind: "text", value: "123" }, { kind: "status", type: "info" }, { kind: "text", value: "06.02.26 15:10:00" }, { kind: "text", value: "Переключение расписания" }, { kind: "text", value: "Расписание" }] },
  { id: "j4", tone: "none", cells: [{ kind: "text", value: "122" }, { kind: "status", type: "success" }, { kind: "text", value: "06.02.26 14:55:00" }, { kind: "text", value: "Команда выполнена" }, { kind: "text", value: "Команда" }] },
];
const catalogColumns: TableColumn[] = [
  { id: "name", title: "Название", header: "plain", width: { mode: "flex", minPx: 80 }, cell: "text" },
  { id: "state", title: "Состояние", header: "plain", width: { mode: "flex", minPx: 80 }, cell: "toggle" },
  { id: "actions", title: "Действия", header: "plain", width: { mode: "hug" }, cell: "action" },
];
const catalogRows = ref<TableRow[]>([
  { id: "c1", cells: [{ kind: "text", value: "ШУНО-01 · Проспект Ленина" }, { kind: "toggle", on: true }, { kind: "action", actions: ["map", "edit", "trash"] }] },
  { id: "c2", cells: [{ kind: "text", value: "ШУНО-02 · Южный участок" }, { kind: "toggle", on: false }, { kind: "action", actions: ["map", "edit", "trash"] }] },
]);
const scheduleColumns: TableColumn[] = [
  { id: "name", title: "Название", header: "plain", width: { mode: "flex", minPx: 160 }, cell: "text" },
  { id: "type", title: "Тип", header: "plain", width: { mode: "fixed", px: 128 }, cell: "label" },
  { id: "active", title: "Активно", header: "plain", width: { mode: "fixed", px: 80 }, cell: "label" },
  { id: "date", title: "Обновлено", header: "plain", width: { mode: "flex", minPx: 160 }, cell: "text" },
  { id: "actions", title: "Действия", header: "plain", width: { mode: "hug" }, cell: "action" },
];
const scheduleStates = [
  { name: "Default", state: undefined },
  { name: "Hover", state: "hover" as const },
  { name: "Selected", state: "selected" as const },
];
function scheduleStateRow(state?: "hover" | "selected"): TableRow[] {
  return [{
    id: state ?? "default",
    state: state === "selected" ? "selected" : undefined,
    preview: state === "hover" ? "hover" : "default",
    cells: [
      { kind: "text", value: "Дополнительное ручное рабочие" },
      { kind: "label", name: "hand" },
      { kind: "label", name: "no" },
      { kind: "text", value: "18.05.26" },
      { kind: "action", actions: ["edit", "trash"] },
    ],
  }];
}
const scheduleRows: TableRow[] = [
  { id: "s1", cells: [{ kind: "text", value: "Дополнительное ручное рабочие" }, { kind: "label", name: "hand" }, { kind: "label", name: "no" }, { kind: "text", value: "18.05.26" }, { kind: "action", actions: ["edit", "trash"] }] },
  { id: "s2", cells: [{ kind: "text", value: "Дополнительное ручное нерабочие" }, { kind: "label", name: "astro" }, { kind: "label", name: "no" }, { kind: "text", value: "18.05.26" }, { kind: "action", actions: ["edit", "trash"] }] },
  { id: "s3", cells: [{ kind: "text", value: "Ручное нерабочие" }, { kind: "label", name: "hand" }, { kind: "label", name: "yes" }, { kind: "text", value: "18.05.26" }, { kind: "action", actions: ["edit", "trash"] }] },
  { id: "s4", cells: [{ kind: "text", value: "Ручное нерабочие" }, { kind: "label", name: "astro" }, { kind: "label", name: "yes" }, { kind: "text", value: "18.05.26" }, { kind: "action", actions: ["edit", "trash"] }] },
];
function onMatrixCheck(payload: { rowId: string; columnIndex: number; checked: boolean }) {
  const row = matrixRows.value.find((r) => r.id === payload.rowId);
  const cell = row?.cells[payload.columnIndex];
  if (cell && cell.kind === "checkbox") cell.checked = payload.checked;
}
function onCatalogToggle(payload: { rowId: string; columnIndex: number; on: boolean }) {
  const row = catalogRows.value.find((r) => r.id === payload.rowId);
  const cell = row?.cells[payload.columnIndex];
  if (cell && cell.kind === "toggle") cell.on = payload.on;
}
function onJournalHide(columnId: string) {
  const column = journalColumns.value.find((item) => item.id === columnId);
  if (!column) return;
  column.hidden = !column.hidden;
}
function onJournalSort(payload: { columnId: string; direction: "asc" | "desc" }) {
  const column = journalColumns.value.find((item) => item.id === payload.columnId);
  if (column) column.sort = payload.direction;
}
function onMatrixHide(columnId: string) {
  const column = matrixColumns.find((item) => item.id === columnId);
  if (column) column.hidden = !column.hidden;
}
function onMatrixSort(payload: { columnId: string; direction: "asc" | "desc" }) {
  const column = matrixColumns.find((item) => item.id === payload.columnId);
  if (column) column.sort = payload.direction;
}
const propertyRows = [
  { label: "Адрес", value: "ШУ-12" },
  { label: "Тип", value: "Шкаф управления" },
  { label: "Режим", value: "Автомат" },
  { label: "Связь", value: "Есть" },
  { label: "Дверь", value: "Закрыта" },
];
const dataListStates = ["default", "hover", "selected", "focus", "disabled"] as const;
const dataListItems = ref<DataListEntry[]>([
  { id: "l1", title: "ШУ-12", supporting: "Шкаф управления · ул. Ленина, 10", status: "success", statusLabel: "Норма" },
  { id: "l2", title: "ШУ-14", supporting: "Шкаф управления · пр. Мира, 4", status: "success", statusLabel: "Включен", preview: "hover" },
  { id: "l3", title: "Линия 3", supporting: "Питающая линия", meta: "24 светильника", status: "success", statusLabel: "Есть" },
  { id: "l4", title: "Опора 18", supporting: "Светильник", status: "danger", statusLabel: "Нет" },
]);
function onDataListSelect(id: string) {
  const item = dataListItems.value.find((row) => row.id === id);
  if (!item || item.preview || (item.state && item.state !== "selected")) return;
  for (const row of dataListItems.value) {
    if (row.state && row.state !== "selected") continue;
    row.state = row.id === id ? "selected" : undefined;
  }
}
const gridColumns: TableColumn[] = [
  { id: "name", title: "Название", header: "filter", width: { mode: "flex", minPx: 120 }, cell: "text" },
  { id: "contactor", title: "Контактор", header: "filter", width: { mode: "flex", minPx: 80 }, cell: "text" },
  { id: "link", title: "Связь", header: "filter", width: { mode: "flex", minPx: 80 }, cell: "text" },
  { id: "mode", title: "Режим", header: "filter", width: { mode: "flex", minPx: 80 }, cell: "text" },
];
const gridRows: TableRow[] = [
  { id: "g1", cells: [{ kind: "text", value: "ШУ-12" }, { kind: "text", value: "Включен" }, { kind: "text", value: "Есть" }, { kind: "text", value: "Автомат" }] },
  { id: "g2", cells: [{ kind: "text", value: "ШУ-14" }, { kind: "text", value: "Включен" }, { kind: "text", value: "Есть" }, { kind: "text", value: "Автомат" }] },
  { id: "g3", cells: [{ kind: "text", value: "Опора 18" }, { kind: "text", value: "Нет" }, { kind: "text", value: "Нет" }, { kind: "text", value: "—" }] },
];
const columnSettingsValues = ["Первый", "Второй", ...Array.from({ length: 8 }, () => "Третий")];
const headerStates = [
  { name: "Default", state: undefined },
  { name: "Hover", state: "hover" as const },
  { name: "Active", state: "active" as const },
];
function headerPreview(state?: "hover" | "active"): TableColumn[] {
  return [{
    id: "coords",
    title: "Координаты",
    header: "filter",
    width: { mode: "fixed", px: 204 },
    cell: "text",
    state: state === "active" ? "active" : undefined,
    preview: state === "hover" ? "hover" : "default",
  }];
}
const pages = [
  {
    hash: "#icons",
    label: "09 Icons",
    lead: "Мастера с доски 09 Icons. Заливка currentColor, не белый из файла; status-* цветные, с токенами.",
  },
  {
    hash: "#button",
    label: "01 Button",
    lead: "Действие на экране. Смысл × размер × состояние. Размер — отдельный сет.",
  },
  {
    hash: "#field",
    label: "02 Field",
    lead: "Ввод, список и несколько строк. State × Text filled. Read-only — не Disabled.",
  },
  {
    hash: "#selection",
    label: "03 Selection",
    lead: "Контроль без подписи. Selected × State. Read-only — не Disabled.",
  },
  {
    hash: "#navigation",
    label: "04 Navigation",
    lead: "Переход, вкладка, пункт списка и пункт дока. Размер — отдельный сет. Active у списка — текущий, не pressed.",
  },
  {
    hash: "#feedback",
    label: "05 Feedback",
    lead: "Сначала вид, потом tone. Notification — ответ на действие. Banner — одно состояние страницы. Event — карточка лога. Alert и Callout нет.",
  },
  {
    hash: "#data",
    label: "06 Data",
    lead: "Порядок: Graph_Tooltips → Property_list → Data_list → matrix | journal | catalog. Data_grid — хром, не четвёртый тип.",
  },
  {
    hash: "#overlay",
    label: "07 Overlay",
    lead: "Порядок: Popover (без scrim) → Form → Confirm → Confirm_Danger. Dialog — инфо / задача 452. Login — 15. Graph_Tooltips — 06. Plast / Button_windows — 01. Marker — 08.",
  },
  {
    hash: "#marker",
    label: "08 Marker",
    lead: "Кадр мастера 355×136: пин 28 внутри, карточка 272 через 83 от края. Строка 36 и Button_windows_M. Position — угол карточки. Map_view — Domain.",
  },
  {
    hash: "#controls",
    label: "10–12 Slider · Divider · DatePicker",
    lead: "Slider 432×24 и 24×432: рельс штрих 8 px, dash 2/2. Divider 1 px color/border/subtle, DatePicker 280/328, Day_Building_Blocks 40×36 и Calendar Card.",
  },
  {
    hash: "#tree",
    label: "13 Tree",
    lead: "Два уровня: Tree_item_Group и Tree_item. Раскрытие по Tree_expander, выбор листа, направляющие Tree_guide.",
  },
  {
    hash: "#shell",
    label: "14 App_shell · 15 Login",
    lead: "Рама экрана: Header 36, Header_screen single|more, Label_Header, Dock и Plate. Login_form — отдельно, без дока.",
  },
] as const;
function pageLead(hash: (typeof pages)[number]["hash"]) {
  return pages.find((page) => page.hash === hash)?.lead ?? "";
}

const markerEvents = [
  "Обрыв контролируемой линии 16",
  "Нет связи с ДКУ 02-90-001 УХЛ1",
];
/** Поле демо: координата — угол пина, не левый верх кадра. Не Map_view. */
const mapPins = ref([
  { id: "shuno-01", type: "warning" as const, position: "bottom-right" as const, title: "ШУНО-01", events: [...markerEvents] },
  { id: "dku-02", type: "info" as const, position: "bottom-left" as const, title: "ДКУ-02", events: [...markerEvents] },
  { id: "shuno-14", type: "danger" as const, position: "top-right" as const, title: "ШУНО-14", events: ["Нет связи с ДКУ 02-90-001 УХЛ1"] },
  { id: "opora-12", type: "warning" as const, position: "top-left" as const, title: "Опора 12", events: [...markerEvents] },
]);
function dismissMapEvent(id: string, index: number) {
  const pin = mapPins.value.find((item) => item.id === id);
  if (!pin) return;
  pin.events = pin.events.filter((_, eventIndex) => eventIndex !== index);
}
/** Колонки warning, danger, info — как сет на доске 08 Marker, включая обмен top-left / top-right у info. */
const markerMasters = [
  { type: "warning", position: "top-right" },
  { type: "danger", position: "top-right" },
  { type: "info", position: "top-left" },
  { type: "warning", position: "top-left" },
  { type: "danger", position: "top-left" },
  { type: "info", position: "top-right" },
  { type: "warning", position: "bottom-left" },
  { type: "danger", position: "bottom-left" },
  { type: "info", position: "bottom-left" },
  { type: "warning", position: "bottom-right" },
  { type: "danger", position: "bottom-right" },
  { type: "info", position: "bottom-right" },
] as const;
function syncRoute() {
  const next = window.location.hash || "#home";
  route.value = pages.some((page) => page.hash === next) ? next : "#home";
}

onMounted(() => window.addEventListener("hashchange", syncRoute));
onUnmounted(() => window.removeEventListener("hashchange", syncRoute));

function setTheme(value: "light" | "dark") {
  theme.value = value;
  document.documentElement.dataset.theme = value;
}

const buttonStates: ButtonState[] = ["default", "hover", "pressed", "focus", "disabled", "loading"];
function buttonState(state: ButtonState) {
  return state === "disabled" || state === "loading" ? state : undefined;
}
function buttonPreview(state: ButtonState) {
  return state === "disabled" || state === "loading" ? undefined : state;
}
function selectionState(state: SelectionState) {
  return state === "disabled" || state === "read-only" ? state : undefined;
}
function selectionPreview(state: SelectionState) {
  return state === "disabled" || state === "read-only" ? undefined : state;
}
function switcherState(state: string) {
  return state === "disabled" || state === "read-only" ? "disabled" as const : undefined;
}
function switcherPreview(state: string) {
  if (state === "disabled" || state === "read-only") return undefined;
  return state as "default" | "hover" | "focus";
}
function fieldState(state: string) {
  if (state === "error" || state === "error-focus") return "error" as const;
  if (state === "disabled" || state === "read-only") return state as "disabled" | "read-only";
  return undefined;
}
function fieldPreview(state: string) {
  if (state === "hover") return "hover" as const;
  if (state === "focus" || state === "error-focus") return "focus" as const;
  if (state === "disabled" || state === "read-only") return undefined;
  return "default" as const;
}
function pointerState(state: string) {
  return state === "disabled" ? "disabled" as const : undefined;
}
function pointerPreview(state: string) {
  return state === "disabled" ? undefined : state as "default" | "hover" | "focus" | "pressed";
}
function listPreview(state: "default" | "hover" | "selected" | "focus" | "disabled") {
  if (state === "hover" || state === "focus" || state === "default") return state;
  return "default" as const;
}
function listState(state: "default" | "hover" | "selected" | "focus" | "disabled") {
  if (state === "selected" || state === "disabled") return state;
  return undefined;
}
const buttonStatesNoLoading = buttonStates.slice(0, 5);
const buttonSizes: ButtonSize[] = ["l", "m", "s"];
const buttonWhen = [
  { ask: "Главное действие экрана", pick: "Primary" },
  { ask: "Обычное действие рядом с главным", pick: "Secondary" },
  { ask: "Тихое действие, без заливки", pick: "Text" },
  { ask: "Необратимое / авария", pick: "Danger" },
  { ask: "Необратимое, без заливки", pick: "Danger-ghost" },
  { ask: "Только иконка", pick: "Icon" },
  { ask: "Шаг влево / вправо / вверх / вниз", pick: "Arrow" },
  { ask: "Хром окна", pick: "Windows" },
  { ask: "Переход по адресу", pick: "Link · 04, не Text" },
] as const;
const labeledFamilies: {
  family: ButtonFamily;
  title: string;
  label: string;
  sizes: readonly ButtonSize[];
}[] = [
  { family: "primary", title: "Primary", label: "Кнопка", sizes: buttonSizes },
  { family: "secondary", title: "Secondary", label: "Кнопка", sizes: buttonSizes },
  { family: "text", title: "Text", label: "Кнопка", sizes: buttonSizes },
  { family: "danger", title: "Danger", label: "Удалить", sizes: buttonSizes },
  { family: "danger-ghost", title: "Danger-ghost", label: "Удалить", sizes: buttonSizes },
];
const arrowDirections = ["left", "right", "up", "down"] as const;
const windowChrome: { icon: IconName; label: string }[] = [
  { icon: "minus", label: "Свернуть" },
  { icon: "window", label: "Развернуть" },
  { icon: "close", label: "Закрыть" },
];
const chromeFamilies: {
  family: ButtonFamily;
  title: string;
  label: string;
  sizes: readonly ButtonSize[];
  states: readonly ButtonState[];
  icon?: IconName;
  direction?: "down";
}[] = [
  { family: "icon", title: "Icon", label: "Карта", sizes: buttonSizes, states: buttonStates, icon: "map" },
  { family: "arrow", title: "Arrow", label: "Стрелка", sizes: ["l", "s"], states: buttonStatesNoLoading, direction: "down" },
  { family: "windows", title: "Windows", label: "Закрыть", sizes: buttonSizes, states: buttonStatesNoLoading },
];
const fieldWhen = [
  { ask: "Подпись слева от поля", pick: "Input leftlabel L / M / S" },
  { ask: "Плотное поле в ряду", pick: "Input S / Select S / Textarea S" },
  { ask: "Несколько строк", pick: "Textarea L / M / S" },
  { ask: "Выбор из списка", pick: "Select L / M / S. Меню — Select_menu" },
  { ask: "Обычный ввод", pick: "Input L / M / S" },
] as const;
const fieldColumns = [
  { name: "Default", state: "default", filled: false },
  { name: "Hover", state: "hover", filled: false },
  { name: "Focus", state: "focus", filled: false },
  { name: "Filled", state: "default", filled: true },
  { name: "Error", state: "error", filled: false },
  { name: "Disabled", state: "disabled", filled: false },
  { name: "Read-only", state: "read-only", filled: true },
  { name: "Active", state: "focus", filled: false },
  { name: "Error-Focus", state: "error-focus", filled: false },
] as const;
const fieldGroups: {
  title: string;
  rows: { title: string; kind: FieldKind; size: "l" | "m" | "s"; openLabel?: string }[];
}[] = [
  {
    title: "Input",
    rows: [
      { title: "Input L", kind: "text", size: "l" },
      { title: "Input M", kind: "text", size: "m" },
      { title: "Input S", kind: "text", size: "s" },
    ],
  },
  {
    title: "Input leftlabel",
    rows: [
      { title: "Input leftlabel L", kind: "text-leftlabel", size: "l" },
      { title: "Input leftlabel M", kind: "text-leftlabel", size: "m" },
      { title: "Input leftlabel S", kind: "text-leftlabel", size: "s" },
    ],
  },
  {
    title: "Select",
    rows: [
      { title: "Select L", kind: "select", size: "l", openLabel: "Open" },
      { title: "Select M", kind: "select", size: "m", openLabel: "Open" },
      { title: "Select S", kind: "select", size: "s", openLabel: "Open" },
    ],
  },
  {
    title: "Textarea",
    rows: [
      { title: "Textarea L", kind: "textarea", size: "l" },
      { title: "Textarea M", kind: "textarea", size: "m" },
      { title: "Textarea S", kind: "textarea", size: "s" },
    ],
  },
];
const selectionStates: SelectionState[] = ["default", "hover", "focus", "disabled", "read-only"];
const switcherStates: SwitcherState[] = ["default", "hover", "focus", "disabled"];
const selectionWhen = [
  { ask: "Независимый мультивыбор", pick: "Checkbox" },
  { ask: "Один из ряда, компактно", pick: "Radio 16" },
  { ask: "Один из ряда, обычный", pick: "Radio 24" },
  { ask: "On/off объекта, сразу", pick: "Toggle_item" },
  { ask: "Секция / чип, не radio и не toggle", pick: "Switcher_items" },
  { ask: "Значение видно, править нельзя", pick: "Read-only, не Disabled" },
  { ask: "Телеметрия шкафа", pick: "Status · 05, не Toggle" },
] as const;
type SelectionKind = "checkbox" | "radio16" | "radio24" | "toggle" | "switcher" | "switcher-icon";
const selectionGroups: {
  title: string;
  rows: {
    title: string;
    kind: SelectionKind;
    value: boolean;
    demo?: boolean;
    states: readonly SelectionState[] | readonly SwitcherState[];
  }[];
}[] = [
  {
    title: "Checkbox_20",
    rows: [
      { title: "Checkbox_20 · Unchecked", kind: "checkbox", value: false, demo: true, states: selectionStates },
      { title: "Checkbox_20 · Checked", kind: "checkbox", value: true, states: selectionStates },
    ],
  },
  {
    title: "Radio-button_16",
    rows: [
      { title: "Radio-button_16 · Unchecked", kind: "radio16", value: false, demo: true, states: selectionStates },
      { title: "Radio-button_16 · Checked", kind: "radio16", value: true, states: selectionStates },
    ],
  },
  {
    title: "Radio-button_24",
    rows: [
      { title: "Radio-button_24 · Unchecked", kind: "radio24", value: false, demo: true, states: selectionStates },
      { title: "Radio-button_24 · Checked", kind: "radio24", value: true, states: selectionStates },
    ],
  },
  {
    title: "Toggle_item",
    rows: [
      { title: "Toggle · Off", kind: "toggle", value: false, demo: true, states: selectionStates },
      { title: "Toggle · On", kind: "toggle", value: true, states: selectionStates },
    ],
  },
  {
    title: "Switcher_items",
    rows: [
      { title: "Switcher · Off", kind: "switcher", value: false, demo: true, states: switcherStates },
      { title: "Switcher · On", kind: "switcher", value: true, states: switcherStates },
      { title: "Switcher · Icon, Off", kind: "switcher-icon", value: false, demo: true, states: switcherStates },
      { title: "Switcher · Icon, On", kind: "switcher-icon", value: true, states: switcherStates },
    ],
  },
];

type NavLinkState = "default" | "hover" | "focus" | "disabled" | "pressed";
type NavTabState = "default" | "hover" | "focus" | "disabled";
type NavListState = "default" | "hover" | "focus" | "disabled";
type NavItemState = "default" | "hover" | "focus" | "pressed" | "disabled";
const linkStates: NavLinkState[] = ["default", "hover", "focus", "disabled", "pressed"];
const tabStates: NavTabState[] = ["default", "hover", "focus", "disabled"];
const listStates: NavListState[] = ["default", "hover", "focus", "disabled"];
const navItemStates: NavItemState[] = ["default", "hover", "focus", "pressed", "disabled"];
const navigationWhen = [
  { ask: "Переход по адресу", pick: "Link, не Text" },
  { ask: "Вкладки экрана", pick: "Horizontal_tabs" },
  { ask: "Пункт выпадающего списка", pick: "Menu_list_item" },
  { ask: "Пункт бокового меню", pick: "Menu_nav_item" },
  { ask: "Группа пунктов — категория", pick: "Menu_group, клик не раскрывает" },
  { ask: "Список или сетка панелей", pick: "Menu_toggle → вид пунктов, колонка 186" },
] as const;
type FeedbackTone = "warning" | "success" | "danger" | "info";
type FeedbackDensity = "default" | "compact";
const feedbackTones: FeedbackTone[] = ["warning", "success", "danger", "info"];
const feedbackDensities: FeedbackDensity[] = ["default", "compact"];
const feedbackCopy: Record<FeedbackTone, string> = {
  warning:
    "Все три фазы ниже нормы\nРекомендуется:\nУстановка автоматической конденсаторной установки (АКУ)\nПроверка наличия двигателей без компенсации\nЦелевой PF после компенсации: ≥0,95",
  success: "Команда выполнена\nКонтактор включён",
  danger: "Нет связи со шкафом\nПроверьте канал ДКУ",
  info: "Плановые работы\n02:00–04:00",
};
const feedbackWhen = [
  { ask: "Нужен ответ, без него нельзя продолжить", pick: "Confirm · 07" },
  { ask: "Ошибка или warning поля", pick: "Field Error · 02" },
  { ask: "Факт телеметрии шкафа", pick: "Status · 03" },
  { ask: "Строка журнала", pick: "row.tone · 06" },
  { ask: "Карточка лога с датой и временем", pick: "Event · 05" },
  { ask: "Hover значения на графике", pick: "Graph_Tooltips · 06" },
  { ask: "Состояние страницы, пока его не снимут", pick: "Banner" },
  { ask: "Короткий ответ на действие", pick: "Notification" },
] as const;
const liveToast = ref<Record<FeedbackDensity, boolean>>({ default: true, compact: true });
const navDemoItems = [
  { id: "map", label: "Карта", icon: "map" as IconName },
  { id: "tree", label: "Дерево устройств", icon: "connection-points" as IconName },
  { id: "cabinets", label: "Шкафы управления", icon: "elektro" as IconName },
];
const labelHeaderLabel = "Дополнительное ручное (Рабочие)";
const labelHeaderSpecs = [
  { type: "primary" as const, name: "Default", preview: "default" as const },
  { type: "primary" as const, name: "Hover", preview: "hover" as const },
  { type: "primary" as const, name: "Focus", preview: "focus" as const },
  { type: "primary" as const, name: "Selected", selected: true, preview: "default" as const },
  { type: "primary" as const, name: "Disabled", state: "disabled" as const },
  { type: "secondary" as const, name: "Default", preview: "default" as const },
  { type: "secondary" as const, name: "Hover", preview: "hover" as const },
  { type: "secondary" as const, name: "Focus", preview: "focus" as const },
  { type: "secondary" as const, name: "Selected", selected: true, preview: "default" as const },
  { type: "secondary" as const, name: "Disabled", state: "disabled" as const },
];
const shellTabs = [
  { id: "manual", label: "Дополнительное ручное (Рабочие)" },
  { id: "astro-1", label: "Основное астрономическое (Ежедневно)" },
  { id: "astro-2", label: "Основное астрономическое (Ежедневно)" },
];
const shellWidths = [1920, 1440, 1280] as const;
</script>

<template>
  <div class="page">
    <header class="page__bar">
      <a class="brand" href="#home" aria-label="На главную">
        <img class="brand__logo" :src="logoUrl" alt="">
        <span class="brand__name g-text-display-m">Graphene</span>
      </a>
      <Button family="secondary" size="s" :icon="theme === 'light' ? 'light-on' : 'light'" @click="setTheme(theme === 'light' ? 'dark' : 'light')">{{ theme === 'light' ? 'dark' : 'light' }}</Button>
    </header>

    <div class="site">
      <aside class="sidebar" aria-label="Разделы кита">
        <a class="sidebar__link g-text-body-m" :class="{ 'sidebar__link--active': route === '#home' }" href="#home">Главная</a>
        <p class="sidebar__title g-text-label-s">Кит</p>
        <a
          v-for="page in pages"
          :key="page.hash"
          class="sidebar__link g-text-body-m"
          :class="{ 'sidebar__link--active': route === page.hash }"
          :href="page.hash"
        >{{ page.label }}</a>
      </aside>

      <section v-if="route === '#home'" class="home">
        <div class="home__head">
          <img class="home__logo" :src="logoUrl" alt="">
          <div>
            <h1 class="g-text-display-l">Graphene</h1>
            <p class="home__version g-text-label-l">Версия {{ kitVersion }}</p>
            <p class="home__text g-text-body-l">Витрина по страницам файла. На главной только уже открытые семьи.</p>
          </div>
        </div>
        <div class="home__catalog">
          <a v-for="page in pages" :key="page.hash" class="home__card" :href="page.hash">
            <span class="g-text-display-s">{{ page.label }}</span>
            <span class="home__card-lead g-text-body-m">{{ page.lead }}</span>
          </a>
        </div>
        <div class="theme-compare">
          <div v-for="mode in (['light', 'dark'] as const)" :key="mode" class="theme-compare__pane" :data-theme="mode">
            <div class="theme-compare__head">
              <span class="g-text-label-l">{{ mode === 'light' ? 'Светлая тема (light)' : 'Тёмная тема (dark)' }}</span>
              <LinkText href="#button">Ссылка</LinkText>
            </div>
            <div class="theme-compare__row">
              <Button family="primary" size="m">Primary</Button>
              <Button family="danger" size="m">Danger</Button>
              <Button family="secondary" size="m">Secondary</Button>
              <Button family="primary" size="m" state="disabled">Disabled</Button>
            </div>
            <div class="theme-compare__row">
              <LabelS name="hand" />
              <LabelS name="astro" />
              <LabelS name="yes" />
              <LabelS name="no" />
            </div>
            <div class="theme-compare__fields">
              <Field label="Обычное поле" placeholder="Введите значение" />
              <Field label="Только чтение" model-value="Read-only" read-only />
              <Field label="Ошибка" model-value="Неверный формат" error="Проверьте значение" />
            </div>
          </div>
        </div>
      </section>

    <section v-if="route === '#icons'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">09 Icons</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#icons") }}</p>
      </header>
      <div class="icon-catalog">
        <div v-for="name in iconNames" :key="name" class="icon-catalog__item">
          <Icon :name="name" />
          <span class="icon-catalog__name g-text-label-s">{{ name }}</span>
          <span v-if="icons[name].w !== 24 || icons[name].h !== 24" class="icon-catalog__size g-text-body-s">{{ icons[name].w }}×{{ icons[name].h }}</span>
        </div>
        <div v-for="(target, alias) in iconAliases" :key="alias" class="icon-catalog__item">
          <Icon :name="alias" />
          <span class="icon-catalog__name g-text-label-s">{{ alias }}</span>
          <span class="icon-catalog__size g-text-body-s">→ {{ target }}</span>
        </div>
      </div>
    </section>

    <section v-if="route === '#button'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">01 Button</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#button") }}</p>
        <ol class="when">
          <li v-for="rule in buttonWhen" :key="rule.ask">
            <span class="when__ask g-text-body-m">{{ rule.ask }}</span>
            <span class="when__pick g-text-label-m">{{ rule.pick }}</span>
          </li>
        </ol>
      </header>

      <section v-for="family in labeledFamilies" :key="family.family" class="board__section">
        <h2 class="g-text-display-s">{{ family.title }}</h2>
        <div v-for="size in family.sizes" :key="family.family + size" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">{{ family.title }} {{ size.toUpperCase() }}</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Button :family="family.family" :size="size">{{ family.label }}</Button>
          </div>
          <div v-for="state in buttonStates" :key="state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <Button :family="family.family" :size="size" :state="buttonState(state)" :preview="buttonPreview(state)">{{ state }}</Button>
          </div>
        </div>
        <!-- Pixso: BOOLEAN Icon = on, INSTANCE_SWAP Icon 2 = Icon/settings-edit. В коде — проп icon. -->
        <div v-for="size in family.sizes" :key="family.family + size + '-icon'" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">{{ family.title }} {{ size.toUpperCase() }} · Icon</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Button :family="family.family" :size="size" icon="settings-edit">{{ family.label }}</Button>
          </div>
          <div v-for="state in buttonStates" :key="state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <Button :family="family.family" :size="size" :state="buttonState(state)" :preview="buttonPreview(state)" icon="settings-edit">{{ state }}</Button>
          </div>
        </div>
        <!-- Pixso: Secondary, BOOLEAN Text = off. Подпись остаётся именем для a11y. -->
        <div v-if="family.family === 'secondary'" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Secondary M · Icon, Text off</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Button family="secondary" size="m" icon="settings-edit" :text="false" aria-label="Кнопка" />
          </div>
          <div v-for="state in buttonStates" :key="state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <Button family="secondary" size="m" :state="buttonState(state)" :preview="buttonPreview(state)" icon="settings-edit" :text="false" aria-label="Кнопка" />
          </div>
        </div>
      </section>

      <section v-for="family in chromeFamilies" :key="family.family" class="board__section">
        <h2 class="g-text-display-s">{{ family.title }}</h2>
        <div v-for="size in family.sizes" :key="family.family + size" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">{{ family.title }} {{ size.toUpperCase() }}</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Button :family="family.family" :size="size" :icon="family.icon" :direction="family.family === 'arrow' && size === 'l' ? 'left' : family.direction" :aria-label="family.family === 'arrow' ? (size === 'l' ? 'Влево' : 'Вниз') : family.label" />
          </div>
          <div v-for="state in family.states" :key="state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <Button :family="family.family" :size="size" :state="buttonState(state)" :preview="buttonPreview(state)" :icon="family.icon" :direction="family.family === 'arrow' && size === 'l' ? 'left' : family.direction" :aria-label="family.family === 'arrow' ? (size === 'l' ? 'Влево' : 'Вниз') : family.label" />
          </div>
        </div>
        <div v-if="family.family === 'arrow'" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Arrow L · caret</span>
          <div v-for="direction in arrowDirections" :key="direction" class="specimen">
            <span class="specimen__name g-text-body-s">{{ direction }}</span>
            <Button family="arrow" size="l" :direction="direction" :aria-label="direction" />
          </div>
        </div>
        <div v-if="family.family === 'windows'" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Windows M · chrome</span>
          <div v-for="item in windowChrome" :key="item.icon" class="specimen">
            <span class="specimen__name g-text-body-s">{{ item.icon }}</span>
            <Button family="windows" size="m" :icon="item.icon" :aria-label="item.label" />
          </div>
        </div>
      </section>
    </section>

    <section v-if="route === '#field'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">02 Field</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#field") }}</p>
        <ol class="when">
          <li v-for="rule in fieldWhen" :key="rule.ask">
            <span class="when__ask g-text-body-m">{{ rule.ask }}</span>
            <span class="when__pick g-text-label-m">{{ rule.pick }}</span>
          </li>
        </ol>
      </header>
      <section v-for="group in fieldGroups" :key="group.title" class="board__section">
        <h2 class="g-text-display-s">{{ group.title }}</h2>
        <template v-for="row in group.rows" :key="row.title">
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">{{ row.title }}</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Field
              v-model="liveField[row.title]"
              :kind="row.kind"
              :size="row.size"
              label="Label"
              :required="row.kind === 'text-leftlabel'"
              :helper="row.kind === 'text-leftlabel' ? 'Optional helper text' : undefined"
              :options="row.kind === 'select' ? selectOptions : undefined"
              placeholder="Placeholder text"
            />
          </div>
          <div v-for="(column, index) in fieldColumns" :key="column.name" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ row.openLabel && index === 7 ? row.openLabel : column.name }}</span>
            <div class="fields__cell">
              <Field
                :kind="row.kind"
                :size="row.size"
                :state="fieldState(column.state)"
                :preview="fieldPreview(column.state)"
                :filled="column.filled"
                label="Label"
                :model-value="column.filled ? 'Input text' : ''"
                :options="row.kind === 'select' ? ['Input text'] : undefined"
                placeholder="Placeholder text"
              />
              <SelectMenu v-if="row.kind === 'select' && index === 7" :size="row.size" />
            </div>
          </div>
        </div>
        <!-- Pixso: BOOLEAN Icon = on, своп Icon/view. У Select каретка своя. -->
        <div v-if="row.kind !== 'select'" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">{{ row.title }} · Icon</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Field
              v-model="liveField[row.title + '-icon']"
              :kind="row.kind"
              :size="row.size"
              icon="view"
              label="Label"
              placeholder="Placeholder text"
            />
          </div>
          <div v-for="column in fieldColumns" :key="row.title + '-icon-' + column.name" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ column.name }}</span>
            <Field
              :kind="row.kind"
              :size="row.size"
              :state="fieldState(column.state)"
              :preview="fieldPreview(column.state)"
              :filled="column.filled"
              icon="view"
              label="Label"
              :model-value="column.filled ? 'Input text' : ''"
              placeholder="Placeholder text"
            />
          </div>
        </div>
        </template>
      </section>
    </section>

    <section v-if="route === '#selection'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">03 Selection</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#selection") }}</p>
        <ol class="when">
          <li v-for="rule in selectionWhen" :key="rule.ask">
            <span class="when__ask g-text-body-m">{{ rule.ask }}</span>
            <span class="when__pick g-text-label-m">{{ rule.pick }}</span>
          </li>
        </ol>
      </header>

      <section v-for="group in selectionGroups" :key="group.title" class="board__section">
        <h2 class="g-text-display-s">{{ group.title }}</h2>
        <div v-for="row in group.rows" :key="row.title" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">{{ row.title }}</span>
          <div v-if="row.demo" class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Checkbox v-if="row.kind === 'checkbox'" v-model:selected="liveCheck" />
            <Radio v-else-if="row.kind === 'radio16'" v-model:selected="liveRadio16" :size="16" />
            <Radio v-else-if="row.kind === 'radio24'" v-model:selected="liveRadio24" :size="24" />
            <ToggleItem v-else-if="row.kind === 'toggle'" v-model:on="liveToggle" />
            <SwitcherItems
              v-else-if="row.kind === 'switcher'"
              v-model:selected="liveSwitcher"
              label="Секция"
            />
            <SwitcherItems
              v-else
              v-model:selected="liveSwitcherIcon"
              label="Секция"
              :icon="true"
            />
          </div>
          <div v-for="state in row.states" :key="row.title + state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <Checkbox
              v-if="row.kind === 'checkbox'"
              :selected="row.value"
              :state="selectionState(state)"
              :preview="selectionPreview(state)"
            />
            <Radio
              v-else-if="row.kind === 'radio16' || row.kind === 'radio24'"
              :selected="row.value"
              :size="row.kind === 'radio24' ? 24 : 16"
              :state="selectionState(state)"
              :preview="selectionPreview(state)"
            />
            <ToggleItem
              v-else-if="row.kind === 'toggle'"
              :on="row.value"
              :state="selectionState(state)"
              :preview="selectionPreview(state)"
            />
            <SwitcherItems
              v-else
              :selected="row.value"
              :state="switcherState(state)"
              :preview="switcherPreview(state)"
              :icon="row.kind === 'switcher-icon'"
              label="Секция"
            />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Status · Label_S</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Status</span>
          <div class="specimen"><span class="specimen__name g-text-body-s">success</span><StatusMark type="success" label="Норма" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">warning</span><StatusMark type="warning" label="Ниже нормы" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">danger</span><StatusMark type="danger" label="Авария" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">info</span><StatusMark type="info" label="Информация" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">neutral</span><StatusMark type="neutral" label="Нейтральное" /></div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Label_S</span>
          <div class="specimen"><span class="specimen__name g-text-body-s">Hand</span><LabelS name="hand" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">Astro</span><LabelS name="astro" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">Yes</span><LabelS name="yes" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">No</span><LabelS name="no" /></div>
        </div>
      </section>
    </section>

    <section v-if="route === '#navigation'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">04 Navigation</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#navigation") }}</p>
        <ol class="when">
          <li v-for="rule in navigationWhen" :key="rule.ask">
            <span class="when__ask g-text-body-m">{{ rule.ask }}</span>
            <span class="when__pick g-text-label-m">{{ rule.pick }}</span>
          </li>
        </ol>
      </header>

      <section class="board__section">
        <h2 class="g-text-display-s">Link_L · Link_M · Link_S</h2>
        <div v-for="size in buttonSizes" :key="'link-' + size" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Link_{{ size.toUpperCase() }}</span>
          <div v-if="size === 'm'" class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <LinkText href="#navigation" size="m">Link</LinkText>
          </div>
          <div v-for="state in linkStates" :key="'link-' + size + state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <LinkText href="#navigation" :size="size" :state="pointerState(state)" :preview="pointerPreview(state)">Link</LinkText>
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Horizontal_tabs</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Selected=False</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <div class="nav-tabs">
              <HorizontalTab
                label="Tab label"
                :selected="liveTab === 'one'"
                @update:selected="liveTab = 'one'"
              />
              <HorizontalTab
                label="Tab label"
                :selected="liveTab === 'two'"
                @update:selected="liveTab = 'two'"
              />
            </div>
          </div>
          <div v-for="state in tabStates" :key="'tab-off-' + state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <HorizontalTab label="Tab label" :state="pointerState(state)" :preview="pointerPreview(state)" />
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Selected=True</span>
          <div v-for="state in tabStates" :key="'tab-on-' + state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <HorizontalTab label="Tab label" :selected="true" :state="pointerState(state)" :preview="pointerPreview(state)" />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Menu_list_item_L · _M · _S</h2>
        <div v-for="size in buttonSizes" :key="'list-' + size" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_list_item_{{ size.toUpperCase() }}</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <div class="list-demo" role="menu" :aria-label="`Пункты меню ${size.toUpperCase()}`">
              <MenuListItem
                v-for="item in listDemo"
                :key="size + item"
                label="Placeholder text"
                :size="size"
                :active="liveList[size] === item"
                @update:active="liveList[size] = item"
              />
            </div>
          </div>
          <div v-for="state in listStates" :key="'list-' + size + state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <MenuListItem label="Placeholder text" :size="size" :state="pointerState(state)" :preview="pointerPreview(state)" />
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">active</span>
            <MenuListItem label="Placeholder text" :size="size" :active="true" />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Select_menu_L · _M · _S</h2>
        <div v-for="size in buttonSizes" :key="'select-menu-' + size" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Select_menu_{{ size.toUpperCase() }}</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <SelectMenu :size="size" />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Menu_nav_item</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Density=Expanded</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuNavItem label="Карта" />
          </div>
          <div v-for="state in navItemStates" :key="'nav-exp-' + state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <MenuNavItem label="Карта" :state="pointerState(state)" :preview="pointerPreview(state)" />
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Density=Collapsed</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuNavItem label="Карта" density="collapsed" />
          </div>
          <div v-for="state in navItemStates" :key="'nav-col-' + state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <MenuNavItem label="Карта" density="collapsed" :state="pointerState(state)" :preview="pointerPreview(state)" />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Menu_user · Menu_clock · Menu_layouts · Menu_version · Menu_toggle · Menu_group · Menu_panels</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_user</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuUser />
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_clock</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuClock />
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_version</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuVersion />
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_layouts</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuLayouts />
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_toggle</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuToggle v-model:view="liveView" />
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">list</span>
            <MenuToggle view="list" />
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">grid</span>
            <MenuToggle view="grid" />
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_group</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuGroup title="Панели" :density="liveView === 'grid' ? 'collapsed' : 'expanded'">
              <MenuNavItem
                v-for="item in navDemoItems"
                :key="item.id"
                :label="item.label"
                :icon="item.icon"
                :density="liveView === 'grid' ? 'collapsed' : 'expanded'"
              />
            </MenuGroup>
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_main</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuMain
              :density="liveDock"
              :groups="[{ title: 'Панели', heading: false, items: navDemoItems }]"
              @update:density="liveDock = $event"
            />
          </div>
        </div>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Menu_panels</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <MenuPanels v-model:density="livePanels">
              <MenuGroup title="Панели" :density="livePanels">
                <MenuNavItem
                  v-for="item in navDemoItems"
                  :key="'panel-' + item.id"
                  :label="item.label"
                  :icon="item.icon"
                  :density="livePanels"
                />
              </MenuGroup>
            </MenuPanels>
          </div>
        </div>
      </section>
    </section>

    <section v-if="route === '#feedback'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">05 Feedback</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#feedback") }}</p>
        <ol class="when">
          <li v-for="rule in feedbackWhen" :key="rule.ask">
            <span class="when__ask g-text-body-m">{{ rule.ask }}</span>
            <span class="when__pick g-text-label-m">{{ rule.pick }}</span>
          </li>
        </ol>
      </header>

      <section class="board__section">
        <h2 class="g-text-display-s">Notification</h2>
        <div v-for="density in feedbackDensities" :key="density" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Density={{ density === "default" ? "Default" : "Compact" }}</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Notification
              v-if="liveToast[density]"
              tone="warning"
              :density="density"
              :message="feedbackCopy.warning"
              @close="liveToast[density] = false"
            />
            <Button v-else family="text" size="s" icon="view" @click="liveToast[density] = true">Показать</Button>
          </div>
          <div v-for="tone in feedbackTones" :key="density + tone" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ tone }}</span>
            <Notification :tone="tone" :density="density" :message="feedbackCopy[tone]" />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Banner</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Tone · Close default false</span>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <Banner tone="info" :message="feedbackCopy.info" />
          </div>
          <div v-for="tone in feedbackTones" :key="'banner-' + tone" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ tone }}</span>
            <Banner :tone="tone" :message="feedbackCopy[tone]" />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Event</h2>
        <div class="specimen-row">
          <div class="specimen"><span class="specimen__name g-text-body-s">Default</span><EventCard name="Нет связи с ДКУ 02-90-001 УХЛ1" date="25.01.2026" time="09:25:10" state="default" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">Error</span><EventCard name="Нет связи с ДКУ 02-90-001 УХЛ1" date="25.01.2026" time="09:25:10" state="error" /></div>
        </div>
      </section>
    </section>

    <section v-if="route === '#data'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">06 Data</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#data") }}</p>
        <p class="board__note g-text-body-m">Тон журнала на строке. Статус шкафа на ячейке. Стрелка шапки открывает Column_settings: ширина колонки, минимум 216. Уход курсора и Escape закрывают. Без scrim.</p>
      </header>

      <section class="board__section">
        <h2 class="g-text-display-s">Graph_Tooltips</h2>
        <div class="specimen-row">
          <div class="specimen">
            <span class="specimen__name g-text-body-s">value / series / phase</span>
            <GraphTooltip value="0,215 кВт" series="Полная" phase="Фаза А" />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Property_row</h2>
        <div class="specimen-row">
          <div class="specimen">
            <span class="specimen__name g-text-body-s">Label / Value</span>
            <PropertyRow label="Label" value="Value" />
          </div>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">Divider false</span>
            <PropertyRow label="Адрес" value="ШУ-12" :divider="false" />
          </div>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">Value danger</span>
            <PropertyRow label="Дверь" value="Открыта" danger />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Property_list</h2>
        <PropertyList title="Свойства" :rows="propertyRows" />
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Data_list_item</h2>
        <div class="specimen-row data-states">
          <div v-for="state in dataListStates" :key="state" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ state }}</span>
            <DataListItem
              title="Название объекта"
              supporting="Вспомогательный текст"
              status="success"
              status-label="Норма"
              :state="listState(state)"
              :preview="listPreview(state)"
            />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Data_list</h2>
        <DataList title="Список" :items="dataListItems" @select="onDataListSelect" />
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Data_grid</h2>
        <div class="specimen-stack">
          <span class="specimen__name g-text-body-s">toolbar · section · rows · total</span>
          <DataGrid title="Объекты" section="Участок · Центр" :columns="gridColumns" :rows="gridRows" :total="{ label: 'Итого', values: ['12', '9', '3'] }" />
        </div>
        <div class="specimen-stack">
          <span class="specimen__name g-text-body-s">Empty</span>
          <DataGrid title="Объекты" :columns="gridColumns" :empty="{ title: 'Нет данных', supporting: 'Измените фильтр или добавьте объект' }" />
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Cell_Header_Filter</h2>
        <div class="specimen-row">
          <div v-for="item in headerStates" :key="item.name" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ item.name }}</span>
            <div class="data-preview">
              <DataTable kind="matrix" :columns="headerPreview(item.state)" :rows="[]" />
            </div>
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Column_settings</h2>
        <div class="specimen-row">
          <div class="specimen">
            <span class="specimen__name g-text-body-s">панель колонки</span>
            <ColumnSettings :values="columnSettingsValues" />
          </div>
        </div>
      </section>

      <section class="board__section">
        <h2 class="g-text-display-s">Table_matrix</h2>
        <DataTable kind="matrix" :columns="matrixColumns" :rows="matrixRows" @update:checkbox="onMatrixCheck" @toggle-hide="onMatrixHide" @sort="onMatrixSort" />
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Table_journal</h2>
        <div class="table-port">
          <DataTable kind="journal" :columns="journalColumns" :rows="journalRows" @toggle-hide="onJournalHide" @sort="onJournalSort" />
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Table_catalog</h2>
        <DataTable kind="catalog" :columns="catalogColumns" :rows="catalogRows" @update:toggle="onCatalogToggle" />
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Row_schedule</h2>
        <div v-for="item in scheduleStates" :key="item.name" class="specimen" inert>
          <span class="specimen__name g-text-body-s">{{ item.name }}</span>
          <DataTable kind="catalog" :columns="scheduleColumns" :rows="scheduleStateRow(item.state)" />
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Table_catalog · schedule</h2>
        <DataTable kind="catalog" :columns="scheduleColumns" :rows="scheduleRows" />
      </section>
    </section>

    <section v-if="route === '#overlay'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">07 Overlay</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#overlay") }}</p>
        <p class="board__note g-text-body-m">Код: pickOverlayKind. Панель 452, scrim color/bg/overlay на сцене. Confirm_Danger Close false, scrim не закрывает. Popover Header×Body×Actions, без scrim. Не Alert, не 4 sizes, не side sheet.</p>
      </header>
      <section class="board__section">
        <h2 class="g-text-display-s">Context option</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Ctx_Option</span>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">Default</span>
            <CtxOption :title="ctxCopy.title" :sub="ctxCopy.sub" state="default" />
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">Active</span>
            <CtxOption :title="ctxCopy.title" :sub="ctxCopy.sub" state="active" />
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">AI_Option_Menu</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">AI_Option_Menu</span>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">Default</span>
            <AiOptionMenu title="Новый чат" state="default" />
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">Active</span>
            <AiOptionMenu title="Новый чат" state="active" />
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Popover</h2>
        <p class="board__note g-text-body-m">Header × Body × Actions. Без scrim — не Modal. TEXT Title / Body, SWAP Icon, BOOLEAN Icon layers · Button 2 · Button 3.</p>
        <div v-for="(row, rowIndex) in popoverRows" :key="rowIndex" class="specimen-row">
          <div v-for="item in row" :key="item.name" class="specimen">
            <span class="specimen__name g-text-body-s">{{ item.name }}</span>
            <Popover :icon="item.icon" :title="item.title" :body="item.body">
              <template v-if="item.actions" #actions>
                <Button v-for="(label, index) in item.actions" :key="item.name + index" family="secondary" size="m">{{ label }}</Button>
              </template>
            </Popover>
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Scrim token</h2>
        <div class="specimen-row">
          <div class="specimen">
            <div class="overlay-token">
              <span class="g-text-label-s">color/bg/overlay</span>
              <p class="g-text-body-s">Modal — собрать из этого + Plast</p>
            </div>
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Dialog · Confirm · Form</h2>
        <p class="board__note g-text-body-m">Dialog / Confirm / Form — панель 452 + scrim сцены. Popover без scrim. Dropdown как сет не заводить — Menu_list / Popover. Confirm_Danger: Close false, только кнопки.</p>
        <div class="specimen-row">
          <div class="specimen">
            <span class="specimen__name g-text-body-s">Dialog</span>
            <OverlayPanel inline kind="dialog" title="Заголовок" body="Текст диалога. Здесь слот body — контент экрана." action-label="Готово" />
          </div>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">Confirm</span>
            <OverlayPanel inline kind="confirm" title="Подтвердите действие" body="Это действие нельзя отменить. Подтвердите, чтобы продолжить." />
          </div>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">Confirm Danger</span>
            <OverlayPanel inline kind="confirm-danger" title="Удалить объект" body="Объект будет удалён безвозвратно. Подтвердите удаление." />
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Form</h2>
        <div class="specimen-row">
          <OverlayPanel inline kind="form" title="Форма" body="Заполните поля и сохраните изменения." action-label="Сохранить">
            <Field v-model="formName" kind="text" size="l" label="Название" placeholder="Введите название" />
            <Field v-model="formCode" kind="text" size="l" label="Код" placeholder="Введите код" />
          </OverlayPanel>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Scrim + Dialog</h2>
        <OverlayPanel class="overlay-stage" inline kind="dialog" title="Заголовок" body="Текст диалога. Здесь слот body — контент экрана." action-label="Готово" />
      </section>
    </section>

    <section v-if="route === '#marker'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">08 Marker</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#marker") }}</p>
        <p class="board__note g-text-body-m marker-meta">Код: type, position. Кадр 355×136 при шапке и двух строках. Заливка info = color/marker/sunrise, не имя варианта. Не Popover · 07 и не Event · 05.</p>
      </header>
      <section class="board__section">
        <h2 class="marker-caption g-text-body-m">Поле. Пин стоит на точке, карточка открывается в угол Position. Не экран Map_view и не снимок GIS.</h2>
        <div class="marker-fit">
          <div class="marker-fit__stage">
            <div class="marker-map">
              <Marker
                v-for="pin in mapPins"
                :key="pin.id"
                :type="pin.type"
                :position="pin.position"
                :title="pin.title"
                :events="pin.events"
                @dismiss="dismissMapEvent(pin.id, $event)"
              />
            </div>
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="marker-caption g-text-body-m">Превью — info, danger, warning.</h2>
        <div class="marker-scroll">
        <div class="marker-preview">
          <Marker type="danger" position="top-right" title="ШУНО-01" :events="markerEvents" />
          <Marker type="info" position="top-right" title="ШУНО-01" :events="markerEvents" />
          <Marker type="warning" position="top-right" title="ШУНО-01" :events="markerEvents" />
        </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="marker-masters-title g-text-label-m">Masters · Marker</h2>
        <div class="marker-scroll">
        <div class="marker-masters">
          <Marker
            v-for="cell in markerMasters"
            :key="cell.type + cell.position"
            :type="cell.type"
            :position="cell.position"
            title="ШУНО-01"
            :events="markerEvents"
          />
        </div>
        </div>
      </section>
    </section>

    <section v-if="route === '#controls'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">10 Slider · 11 Divider · 12 DatePicker</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#controls") }}</p>
      </header>
      <section class="board__section">
        <h2 class="g-text-display-s">10 Slider</h2>
        <div class="specimen-stack">
          <div class="specimen"><span class="specimen__name g-text-body-s">demo ({{ liveSlider }})</span><Slider v-model="liveSlider" :min="0" :max="100" aria-label="Яркость" /></div>
          <div class="specimen" inert><span class="specimen__name g-text-body-s">default</span><Slider :model-value="30" :min="0" :max="100" preview="default" /></div>
          <div class="specimen" inert><span class="specimen__name g-text-body-s">hover</span><Slider :model-value="30" :min="0" :max="100" preview="hover" /></div>
          <div class="specimen" inert><span class="specimen__name g-text-body-s">disabled</span><Slider :model-value="30" :min="0" :max="100" disabled /></div>
          <div class="specimen" inert><span class="specimen__name g-text-body-s">read-only</span><Slider :model-value="30" :min="0" :max="100" read-only /></div>
        </div>
        <div class="specimen-row slider-vertical">
          <div class="specimen"><span class="specimen__name g-text-body-s">vertical ({{ liveSliderVertical }})</span><Slider v-model="liveSliderVertical" orientation="vertical" :min="0" :max="100" aria-label="Яркость" /></div>
          <div class="specimen" inert><span class="specimen__name g-text-body-s">default</span><Slider orientation="vertical" :model-value="70" :min="0" :max="100" preview="default" /></div>
          <div class="specimen" inert><span class="specimen__name g-text-body-s">hover</span><Slider orientation="vertical" :model-value="70" :min="0" :max="100" preview="hover" /></div>
          <div class="specimen" inert><span class="specimen__name g-text-body-s">disabled</span><Slider orientation="vertical" :model-value="70" :min="0" :max="100" disabled /></div>
          <div class="specimen" inert><span class="specimen__name g-text-body-s">read-only</span><Slider orientation="vertical" :model-value="70" :min="0" :max="100" read-only /></div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">11 Divider</h2>
        <div class="specimen-row">
          <div class="specimen"><span class="specimen__name g-text-body-s">Horizontal</span><Divider orientation="horizontal" /></div>
          <div class="specimen"><span class="specimen__name g-text-body-s">Vertical</span><Divider orientation="vertical" /></div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">12 Day_Building_Blocks · DatePicker · Calendar Card</h2>
        <div class="specimen-row">
          <div v-for="cell in daySpecimens" :key="cell.name" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ cell.name }}</span>
            <DayCell :label="cell.label" :type="cell.type" :preview="cell.preview" :disabled="cell.disabled" :weekday="cell.weekday" />
          </div>
        </div>
        <div class="specimen-row">
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">Closed</span>
            <DatePicker model-value="14.05.2026" label="Дата" :open="false" />
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">Disabled</span>
            <DatePicker model-value="14.05.2026" label="Дата" disabled />
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">Read-only</span>
            <DatePicker model-value="14.05.2026" label="Дата" read-only />
          </div>
          <div class="specimen">
            <span class="specimen__name g-text-body-s">Open · {{ liveDate }}</span>
            <DatePicker v-model="liveDate" v-model:open="liveDateOpen" label="Дата" today="14.05.2026" />
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">Month · Years</span>
            <Month :year="2026" :month="4" view="years" />
          </div>
        </div>
        <div class="specimen-row">
          <div class="specimen" style="width: 100%; align-items: stretch;">
            <span class="specimen__name g-text-body-s">Calendar Card</span>
            <CalendarCard v-model:start="cardStart" v-model:end="cardEnd" today="14.05.2026" />
          </div>
        </div>
      </section>
    </section>

    <section v-if="route === '#tree'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">13 Tree</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#tree") }}</p>
      </header>
      <section class="board__section">
        <h2 class="g-text-display-s">Tree_panel · Tree_toggle</h2>
        <div class="specimen-row">
          <div class="specimen">
            <span class="specimen__name g-text-body-s">demo</span>
            <TreePanel
              :groups="treeGroups"
              show-controls
              @toggle="onTreeToggle"
              @select="onTreeSelect"
              @expand-all="setAllTreeOpen(true)"
              @collapse-all="setAllTreeOpen(false)"
            />
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Tree_item_Group</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">Open × State × Last</span>
          <div v-for="spec in treeGroupSpecs" :key="spec.name" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ spec.name }}</span>
            <TreePanel :groups="spec.groups" />
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Tree_item</h2>
        <div class="specimen-row">
          <span class="specimen-row__title g-text-display-s">State</span>
          <div v-for="spec in treeItemSpecs" :key="spec.name" class="specimen" inert>
            <span class="specimen__name g-text-body-s">{{ spec.name }}</span>
            <TreePanel :groups="spec.groups" />
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Tree_expander</h2>
        <div v-for="type in ['Minus', 'Plus']" :key="type" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">{{ type }}</span>
          <div
            v-for="spec in treeExpanderSpecs.filter((item) => item.type === type)"
            :key="spec.type + spec.state"
            class="specimen"
            inert
          >
            <span class="specimen__name g-text-body-s">{{ spec.state }}</span>
            <TreePanel :groups="spec.groups" />
          </div>
        </div>
      </section>
    </section>

    <section v-if="route === '#shell'" class="board">
      <header class="board__head">
        <h1 class="g-text-display-m">14 App_shell · 15 Login</h1>
        <p class="board__lead g-text-body-l">{{ pageLead("#shell") }}</p>
      </header>
      <section class="board__section">
        <h2 class="g-text-display-s">Header_screen</h2>
        <div class="specimen-row">
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">single</span>
            <div class="shell-swatch shell-swatch--wide">
              <HeaderScreen type="single" title="Светильники" />
            </div>
          </div>
          <div class="specimen" inert>
            <span class="specimen__name g-text-body-s">more</span>
            <div class="shell-swatch shell-swatch--wide">
              <HeaderScreen type="more" title="Светильники" :tabs="shellTabs" />
            </div>
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">Label_Header</h2>
        <div v-for="type in ['primary', 'secondary']" :key="type" class="specimen-row">
          <span class="specimen-row__title g-text-display-s">{{ type === "primary" ? "Primary" : "Secondary" }}</span>
          <div
            v-for="spec in labelHeaderSpecs.filter((item) => item.type === type)"
            :key="type + spec.name"
            class="specimen"
            inert
          >
            <span class="specimen__name g-text-body-s">{{ spec.name }}</span>
            <div class="shell-swatch">
              <LabelHeader
                :label="labelHeaderLabel"
                :type="spec.type"
                :selected="spec.selected"
                :state="spec.state"
                :preview="spec.preview"
              />
            </div>
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">App_shell</h2>
        <div class="shell-parents">
          <div v-for="width in shellWidths" :key="width" class="shell-parent">
            <span class="specimen__name g-text-body-s">{{ width }} · dock {{ width === 1280 ? 134 : 202 }}</span>
            <div class="shell-parent__frame" :style="{ width: width + 'px' }">
              <AppShell inline :width="width" screen-header="more" title="Светильники" :tabs="shellTabs">
                <template #dock>
                  <MenuMain
                    :density="liveDock"
                    :groups="[{ title: 'Панели', heading: false, items: navDemoItems }]"
                    @update:density="liveDock = $event"
                  />
                </template>
                <DataGrid title="Объекты" :columns="matrixColumns" :rows="matrixRows" />
              </AppShell>
            </div>
          </div>
        </div>
      </section>
      <section class="board__section">
        <h2 class="g-text-display-s">15 Login_form</h2>
        <div class="specimen-row">
          <div class="specimen">
            <span class="specimen__name g-text-body-s">Login_form</span>
            <LoginForm>
              <Field v-model="loginUser" kind="text" size="l" label="Логин" placeholder="Placeholder text" />
              <Field
                v-model="loginPass"
                kind="text"
                size="l"
                icon="view"
                label="Пароль"
                placeholder="Placeholder text"
                helper="Надёжный пароль: от 12 знаков, разные типы символов"
              />
            </LoginForm>
          </div>
        </div>
      </section>
    </section>
    </div>
  </div>
</template>

<style>
body { margin: 0; }
.page {
  min-height: 100vh;
  background: var(--color-bg-canvas);
  color: var(--color-fg-primary);
}
.page__bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 var(--space-24);
  background: var(--color-bg-surface);
  box-shadow: inset 0 -1px 0 var(--color-border-subtle);
}
.brand {
  display: flex;
  align-items: center;
  gap: var(--space-12);
  color: inherit;
  text-decoration: none;
}
.brand__logo { width: 44px; height: 44px; }
.site {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: var(--space-40);
  padding: 64px 48px 40px 0;
}
.sidebar {
  position: sticky;
  top: 64px;
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  align-self: start;
  padding: var(--space-16);
  background: var(--color-bg-surface);
}
.sidebar__title { margin: var(--space-8) 0 0; color: var(--color-fg-tertiary); }
.sidebar__link {
  padding: var(--space-8);
  color: var(--color-fg-primary);
  text-decoration: none;
}
.sidebar__link--active { background: var(--color-bg-selected); }
.home {
  display: flex;
  flex-direction: column;
  gap: var(--space-32);
  padding: var(--space-32);
  background: var(--color-bg-surface);
}
.home__head {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: var(--space-32);
  align-items: center;
}
.home__logo { width: 180px; height: auto; }
.home__version { margin: var(--space-8) 0 0; color: var(--color-fg-tertiary); }
.home__text { margin: var(--space-16) 0 0; color: var(--color-fg-secondary); }
.home__catalog {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-8);
}
.home__card {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
  padding: var(--space-16);
  color: inherit;
  text-decoration: none;
  background: var(--color-bg-canvas);
}
.home__card-lead { color: var(--color-fg-secondary); }
h1, h2 { margin: 0; }
.board {
  display: flex;
  flex-direction: column;
  gap: var(--space-24);
  min-width: 0;
  padding-top: var(--space-32);
}
.board__lead { margin: var(--space-16) 0 0; color: var(--color-fg-secondary); }
.board__note { margin: var(--space-8) 0 0; color: var(--color-fg-secondary); }
/* 720×320: DS_Graphene, 07 Overlay / Dialog_stage. Not on the space scale. */
.overlay-stage.g-overlay--inline {
  box-sizing: border-box;
  width: 720px;
  max-width: 100%;
  height: 320px;
  padding: 0;
}
.board .g-overlay--inline:not(.overlay-stage) {
  background: transparent;
  padding: 0;
}
/* 240px, gap 4: DS_Graphene, 07 Overlay / Scrim token. Two text lines, no swatch. */
.overlay-token {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
  width: 240px;
}
.overlay-token p { margin: 0; color: var(--color-fg-secondary); }
.when {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  margin: var(--space-16) 0 0;
  padding: 0;
  list-style: none;
}
.when li {
  display: flex;
  align-items: baseline;
  gap: var(--space-4);
}
.when__ask { color: var(--color-fg-secondary); }
.when__pick { color: var(--color-fg-primary); }
.board__section { display: flex; flex-direction: column; gap: var(--space-16); min-width: 0; }
.table-port .g-table-scroll { max-height: calc(var(--space-40) * 4); }
.data-preview { width: 204px; }
.data-preview .g-table { width: 204px; }
.data-states .specimen { flex: 0 0 420px; width: 420px; }
.specimen-row__title { flex: 1 0 100%; color: var(--color-fg-primary); }
.specimen-row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-32);
  padding: var(--space-24);
  background: var(--color-bg-surface);
  box-shadow: inset 0 0 0 1px var(--color-border-subtle);
}
.specimen {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-24);
}
.specimen__name { color: var(--color-fg-tertiary); }
.specimen[inert] .g-tree__row--leaf:not([data-preview]):hover .g-tree__body,
.specimen[inert] .g-tree__row--leaf:not([data-preview]):active .g-tree__body {
  background: transparent;
  box-shadow: none;
}
.specimen[inert] .g-tree__expander:not([data-preview]):hover,
.specimen[inert] .g-tree__expander:not([data-preview]):active {
  background: transparent;
  border-color: var(--color-border-muted);
  border-width: 1px;
  color: var(--color-fg-secondary);
}
.specimen-stack {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-16);
  padding: var(--space-24);
  background: var(--color-bg-surface);
  box-shadow: inset 0 0 0 1px var(--color-border-subtle);
}
.slider-vertical { gap: var(--space-24); }
.slider-vertical .specimen { flex: 0 0 80px; width: 80px; }
.fields__cell { display: flex; flex-direction: column; }
.list-demo { display: flex; flex-direction: column; align-items: flex-start; }
.nav-tabs { display: flex; flex-direction: column; align-items: flex-start; }
.nav-tabs { flex-direction: row; }
.icon-catalog {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: var(--space-8);
}
.icon-catalog__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-8);
  padding: var(--space-16);
  background: var(--color-bg-surface);
  color: var(--color-fg-primary);
}
.icon-catalog__item .g-icon { width: 24px; height: 24px; }
.icon-catalog__name { color: var(--color-fg-secondary); text-align: center; }
.icon-catalog__size { color: var(--color-fg-tertiary); }
.theme-compare {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(360px, 1fr));
  gap: var(--space-16);
}
.theme-compare__pane {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  padding: var(--space-24);
  background: var(--color-bg-surface);
  color: var(--color-fg-primary);
  box-shadow: inset 0 0 0 1px var(--color-border-subtle);
}
.theme-compare__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-12);
}
.theme-compare__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-8);
}
.theme-compare__fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: var(--space-12);
}
.shell-swatch {
  background: var(--color-bg-canvas);
  padding: var(--space-8);
}
.shell-swatch .g-screen-header[data-type="single"] { width: 720px; }
.shell-parents {
  display: flex;
  gap: var(--space-24);
  overflow: auto;
  padding: var(--space-24);
  background: var(--color-bg-canvas);
}
.shell-parent {
  display: flex;
  flex-direction: column;
  gap: var(--space-16);
  flex: none;
}
/* 1080: DS_Graphene, App_shell artboard. */
.shell-parent__frame {
  height: 1080px;
  flex: none;
  overflow: hidden;
}
.marker-meta { color: var(--color-fg-tertiary); }
.marker-caption { margin: 0; color: var(--color-fg-tertiary); }
.marker-masters-title { margin: 0; color: var(--color-fg-primary); }
/* Поле 1200×640 сжимается целиком под колонку. Кадр маркера в коде остаётся 355. */
.marker-fit {
  container-type: inline-size;
  width: 100%;
  min-width: 0;
}
.marker-fit__stage {
  width: min(1200px, 100%);
  height: calc(640px * min(1, 100cqw / 1200px));
  overflow: hidden;
}
.marker-fit__stage .marker-map {
  transform-origin: top left;
  transform: scale(min(1, 100cqw / 1200px));
}
/* Превью и сет мастеров шире колонки: строка переносится, кадр 355 не сжимается. */
.marker-scroll {
  max-width: 100%;
  min-width: 0;
  overflow-x: auto;
}
.marker-map {
  position: relative;
  width: 1200px;
  height: 640px;
  background-color: var(--color-bg-sunken);
  background-image:
    linear-gradient(to right, var(--color-border-subtle) 1px, transparent 1px),
    linear-gradient(to bottom, var(--color-border-subtle) 1px, transparent 1px);
  background-size: var(--space-48) var(--space-48);
}
.marker-map .g-marker { position: absolute; }
.marker-map .g-marker[data-position="bottom-right"] { left: var(--space-64); top: var(--space-48); }
.marker-map .g-marker[data-position="bottom-left"] { right: var(--space-64); top: var(--space-48); }
.marker-map .g-marker[data-position="top-right"] { left: var(--space-64); bottom: var(--space-48); }
.marker-map .g-marker[data-position="top-left"] { right: var(--space-64); bottom: var(--space-48); }
.marker-preview {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--space-24);
}
.marker-masters {
  display: grid;
  /* 355: кадр мастера. 157px и 80px: шаг сета на доске 08 Marker. Не в шкале space. */
  grid-template-columns: repeat(auto-fit, 355px);
  column-gap: 157px;
  row-gap: 80px;
}
</style>
