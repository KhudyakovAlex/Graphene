<script setup lang="ts">
import Checkbox from "./Checkbox.vue";
import StatusMark from "./StatusMark.vue";
import ToggleItem from "./ToggleItem.vue";
import Icon from "./Icon.vue";

type ColumnWidth =
  | { mode: "fixed"; px: number }
  | { mode: "flex"; grow?: number; minPx: number }
  | { mode: "hug" };

type Cell =
  | { kind: "text"; value: string }
  | { kind: "status"; type: "success" | "warning" | "danger" | "info" | "neutral"; label?: string }
  | { kind: "checkbox"; checked: boolean }
  | { kind: "toggle"; on: boolean }
  | { kind: "label"; name: string }
  | { kind: "action"; actions: Array<"map" | "edit" | "trash"> }
  | { kind: "hide" };

defineProps<{
  kind: "matrix" | "journal" | "catalog";
  columns: Array<{ id: string; title: string; header: "plain" | "filter"; width: ColumnWidth; cell: string }>;
  rows: Array<{ id: string; state?: "default" | "hover" | "selected"; tone?: "none" | "danger" | "warning" | "info"; cells: Cell[] }>;
}>();

function widthOf(width: ColumnWidth) {
  if (width.mode === "fixed") return `${width.px}px`;
  if (width.mode === "hug") return "1%";
  return `${width.minPx}px`;
}
</script>

<template>
  <table class="g-table" :data-kind="kind">
    <colgroup>
      <col v-for="column in columns" :key="column.id" :style="{ width: widthOf(column.width) }" :data-hide="column.cell === 'hide' ? '' : undefined" />
    </colgroup>
    <thead>
      <tr>
        <th v-for="column in columns" :key="column.id">
          <span v-if="column.header === 'filter'">{{ column.title }}</span>
          <span v-else>{{ column.title }}</span>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.id" :data-tone="row.tone && row.tone !== 'none' ? row.tone : undefined" :data-state="row.state">
        <td v-for="(cell, index) in row.cells" :key="index" :data-kind="cell.kind">
          <template v-if="cell.kind === 'text' || cell.kind === 'label'">{{ cell.kind === "text" ? cell.value : cell.name }}</template>
          <Checkbox v-else-if="cell.kind === 'checkbox'" :selected="cell.checked" />
          <StatusMark v-else-if="cell.kind === 'status'" :type="cell.type" :label="cell.label" />
          <ToggleItem v-else-if="cell.kind === 'toggle'" :on="cell.on" />
          <span v-else-if="cell.kind === 'action'">
            <Icon v-for="action in cell.actions" :key="action" :name="action" />
          </span>
        </td>
      </tr>
    </tbody>
  </table>
</template>
