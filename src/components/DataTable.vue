<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from "vue";
import Button from "./Button.vue";
import Checkbox from "./Checkbox.vue";
import ColumnSettings from "./ColumnSettings.vue";
import LabelS from "./LabelS.vue";
import StatusMark from "./StatusMark.vue";
import ToggleItem from "./ToggleItem.vue";

export type TableKind = "matrix" | "journal" | "catalog";
export type RowState = "selected";
export type RowPreview = "default" | "hover";
export type RowTone = "none" | "danger" | "warning" | "info";
export type HeaderMode = "plain" | "filter";
export type HeaderState = "active";
export type StatusType = "success" | "warning" | "danger" | "info" | "neutral";
export type ScheduleLabel = "hand" | "astro" | "yes" | "no";
export type ActionId = "map" | "edit" | "trash";

export type ColumnWidth =
  | { mode: "fixed"; px: number }
  | { mode: "flex"; grow?: number; minPx: number }
  | { mode: "hug" };

export type TableColumn = {
  id: string;
  title: string;
  header: HeaderMode;
  width: ColumnWidth;
  cell: "text" | "status" | "checkbox" | "toggle" | "label" | "action" | "hide";
  statusLabel?: boolean;
  hidden?: boolean;
  /** Column settings: sort, filter, arrow. Journal «№» is false — only the hide icon. */
  settings?: boolean;
  sort?: "asc" | "desc";
  filtered?: boolean;
  active?: boolean;
  state?: HeaderState;
  preview?: "default" | "hover";
};

export type TableCell =
  | { kind: "text"; value: string }
  | { kind: "status"; type: StatusType; label?: string }
  | { kind: "checkbox"; checked: boolean; disabled?: boolean; readOnly?: boolean }
  | { kind: "toggle"; on: boolean; disabled?: boolean; readOnly?: boolean }
  | { kind: "label"; name: ScheduleLabel; label?: string }
  | { kind: "action"; actions: ActionId[] }
  | { kind: "hide" };

export type TableRow = {
  id: string;
  state?: RowState;
  preview?: RowPreview;
  tone?: RowTone;
  cells: TableCell[];
};

const props = defineProps<{
  kind: TableKind;
  columns: TableColumn[];
  rows: TableRow[];
  section?: string;
}>();

const emit = defineEmits<{
  "update:checkbox": [payload: { rowId: string; columnIndex: number; checked: boolean }];
  "update:toggle": [payload: { rowId: string; columnIndex: number; on: boolean }];
  action: [payload: { rowId: string; action: ActionId }];
  "open-filter": [columnId: string];
  "toggle-hide": [columnId: string];
  sort: [payload: { columnId: string; direction: "asc" | "desc" }];
  "row-click": [rowId: string];
}>();

const ACTION_ICON = 24;
const ACTION_GAP = 4;
const ACTION_PAD = 24;
const SETTINGS_MIN = 216;

const openId = ref<string | null>(null);
const anchor = ref<{ top: number; left: number; width: number } | null>(null);
let closeTimer = 0;

function isColumnHidden(column: TableColumn) {
  return column.hidden === true || column.cell === "hide";
}

function hugTrackPx(index: number) {
  let count = 0;
  for (const row of props.rows) {
    const cell = row.cells[index];
    if (cell?.kind === "action") count = Math.max(count, cell.actions.length);
  }
  // action_cell is n×24 + gaps + pad 12×2. The 1px stroke sits inside the border box.
  return count * ACTION_ICON + Math.max(0, count - 1) * ACTION_GAP + ACTION_PAD + 1;
}

function trackPx(column: TableColumn, index: number) {
  if (isColumnHidden(column)) return 24;
  if (column.width.mode === "fixed") return column.width.px;
  if (column.width.mode === "hug") return hugTrackPx(index);
  return column.width.minPx;
}

const tableMinWidth = computed(() =>
  props.columns.reduce((sum, column, index) => sum + trackPx(column, index), 0),
);

function colStyle(column: TableColumn, index: number) {
  if (isColumnHidden(column) || column.width.mode !== "flex") {
    return { width: `${trackPx(column, index)}px` };
  }
  return {};
}

function displayKind(column: TableColumn, cell: TableCell | undefined) {
  if (isColumnHidden(column) || cell?.kind === "hide") return "hide" as const;
  return cell?.kind;
}

function visibleCells(column: TableColumn, cell: TableCell | undefined) {
  if (!cell || displayKind(column, cell) === "hide") return [];
  return [cell];
}

function displayLabel(column: TableColumn, cell: TableCell | undefined) {
  if (cell?.kind !== "status" || displayKind(column, cell) === "hide") return undefined;
  // Journal status is the row icon only. A label in the cell must not switch the 8px padding.
  if (props.kind === "journal") return "false";
  return String(Boolean(cell.label));
}

function headerPreview(column: TableColumn) {
  if (openId.value === column.id) return "hover";
  return column.preview;
}

function headerData(column: TableColumn) {
  if (openId.value === column.id) return undefined;
  return column.state === "active" || column.active ? "active" : undefined;
}

/** Sortable filter header. Plain headers and settings: false (journal «№») are not. */
function ariaSort(column: TableColumn): "ascending" | "descending" | "none" | undefined {
  if (column.header !== "filter" || column.settings === false) return undefined;
  if (column.sort === "asc") return "ascending";
  if (column.sort === "desc") return "descending";
  return "none";
}

function onCellClick(event: MouseEvent, column: TableColumn, cell: TableCell | undefined) {
  const kind = displayKind(column, cell);
  if (kind === "checkbox" || kind === "toggle" || kind === "action") event.stopPropagation();
}

function place(event: Event) {
  const th = (event.currentTarget as HTMLElement).closest("th");
  if (!th) return;
  const box = th.getBoundingClientRect();
  anchor.value = {
    top: box.bottom,
    left: box.left,
    width: Math.max(box.width, SETTINGS_MIN),
  };
}

function openSettings(columnId: string, event: Event) {
  window.clearTimeout(closeTimer);
  place(event);
  openId.value = columnId;
  emit("open-filter", columnId);
}

function queueClose() {
  window.clearTimeout(closeTimer);
  closeTimer = window.setTimeout(() => {
    openId.value = null;
  }, 120);
}

function cancelClose() {
  window.clearTimeout(closeTimer);
}

function closeSettings() {
  window.clearTimeout(closeTimer);
  openId.value = null;
}

function onHide() {
  if (!openId.value) return;
  emit("toggle-hide", openId.value);
  closeSettings();
}

watch(openId, (id, _, onCleanup) => {
  if (!id) return;
  const onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") closeSettings();
  };
  window.addEventListener("keydown", onKey);
  onCleanup(() => window.removeEventListener("keydown", onKey));
});

onBeforeUnmount(() => window.clearTimeout(closeTimer));

const actionLabels: Record<ActionId, string> = {
  map: "Показать на карте",
  edit: "Редактировать",
  trash: "Удалить",
};
</script>

<template>
  <div class="g-table-scroll">
    <table class="g-table" :data-kind="kind" :style="{ minWidth: `${tableMinWidth}px` }">
      <colgroup>
        <col
          v-for="(column, index) in columns"
          :key="column.id"
          :style="colStyle(column, index)"
          :data-hide="isColumnHidden(column) ? '' : undefined"
        />
      </colgroup>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.id"
            :data-header="column.header"
            :data-cell="column.cell"
            :data-hide="isColumnHidden(column) ? '' : undefined"
            :data-state="headerData(column)"
            :data-preview="headerPreview(column)"
            :aria-sort="ariaSort(column)"
            @mouseenter="openId === column.id && cancelClose()"
            @focusin="openId === column.id && cancelClose()"
            @mouseleave="openId === column.id && queueClose()"
            @focusout="openId === column.id && queueClose()"
          >
            <Button
              v-if="isColumnHidden(column)"
              family="icon"
              size="m"
              icon="view"
              :aria-label="`Показать колонку ${column.title}`"
              @click="emit('toggle-hide', column.id)"
            />
            <div v-else-if="column.header === 'filter'" class="g-table__th-filter">
              <span class="g-table__th-title g-text-body-s">{{ column.title }}</span>
              <span class="g-table__th-tools">
                <Button
                  family="icon"
                  size="m"
                  icon="view-off"
                  :aria-label="`Скрыть колонку ${column.title}`"
                  @click="emit('toggle-hide', column.id)"
                />
                <template v-if="column.settings !== false">
                  <Button
                    family="icon"
                    size="m"
                    :icon="column.sort === 'desc' ? 'arrow-down' : 'arrow-up'"
                    :aria-label="column.sort === 'desc' ? 'Сортировка по убыванию' : 'Сортировка по возрастанию'"
                  />
                  <Button
                    family="icon"
                    size="m"
                    icon="filter"
                    aria-label="Фильтр"
                  />
                  <Button
                    family="arrow"
                    size="s"
                    direction="down"
                    :aria-label="`Настройки колонки ${column.title}`"
                    :aria-expanded="openId === column.id"
                    @mouseenter="openSettings(column.id, $event)"
                    @focusin="openSettings(column.id, $event)"
                    @click="openSettings(column.id, $event)"
                  />
                </template>
              </span>
            </div>
            <span v-else class="g-table__th-title g-text-body-s">{{ column.title }}</span>
          </th>
        </tr>
      </thead>
      <tbody v-if="section">
        <tr data-section>
          <td :colspan="columns.length">
            <span class="g-text-label-m">{{ section }}</span>
          </td>
        </tr>
      </tbody>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.id"
          :data-tone="kind === 'journal' && row.tone && row.tone !== 'none' ? row.tone : undefined"
          :data-state="row.state"
          :data-preview="row.preview"
          @click="emit('row-click', row.id)"
        >
          <td
            v-for="(column, index) in columns"
            :key="column.id"
            :data-kind="displayKind(column, row.cells[index])"
            :data-label="displayLabel(column, row.cells[index])"
            @click="onCellClick($event, column, row.cells[index])"
          >
            <template v-for="cell in visibleCells(column, row.cells[index])" :key="cell.kind">
              <span v-if="cell.kind === 'text'" class="g-table__text g-text-body-m">{{ cell.value }}</span>
              <LabelS v-else-if="cell.kind === 'label'" :name="cell.name" :label="cell.label" />
              <Checkbox
                v-else-if="cell.kind === 'checkbox'"
                :selected="cell.checked"
                :disabled="cell.disabled"
                :read-only="cell.readOnly"
                @update:selected="emit('update:checkbox', { rowId: row.id, columnIndex: index, checked: $event })"
                @click.stop
              />
              <StatusMark
                v-else-if="cell.kind === 'status'"
                :type="cell.type"
                :label="kind === 'journal' ? undefined : cell.label"
              />
              <ToggleItem
                v-else-if="cell.kind === 'toggle'"
                :on="cell.on"
                :disabled="cell.disabled"
                :read-only="cell.readOnly"
                @update:on="emit('update:toggle', { rowId: row.id, columnIndex: index, on: $event })"
                @click.stop
              />
              <span v-else-if="cell.kind === 'action'" class="g-table__actions" @click.stop>
                <Button
                  v-for="action in cell.actions"
                  :key="action"
                  family="icon"
                  size="m"
                  :icon="action"
                  :aria-label="actionLabels[action]"
                  @click="emit('action', { rowId: row.id, action })"
                />
              </span>
            </template>
          </td>
        </tr>
      </tbody>
    </table>
    <ColumnSettings
      v-if="openId && anchor"
      class="g-table-settings"
      :style="{ top: `${anchor.top}px`, left: `${anchor.left}px`, width: `${anchor.width}px` }"
      @mouseenter="cancelClose"
      @focusin="cancelClose"
      @mouseleave="queueClose"
      @focusout="queueClose"
      @close="closeSettings"
      @hide="onHide"
      @sort="emit('sort', { columnId: openId!, direction: $event })"
    />
  </div>
</template>
