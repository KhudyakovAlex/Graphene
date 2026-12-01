<script setup lang="ts">
import { computed } from "vue";
import Button from "./Button.vue";
import DataTable, { type TableColumn, type TableRow } from "./DataTable.vue";
import Icon from "./Icon.vue";

const props = withDefaults(
  defineProps<{
    title: string;
    columns: TableColumn[];
    rows?: TableRow[];
    section?: string;
    total?: { label: string; values: string[] } | null;
    empty?: { title: string; supporting: string } | null;
    filter?: boolean;
    view?: boolean;
    search?: boolean;
  }>(),
  {
    rows: () => [],
    total: null,
    empty: null,
    filter: true,
    view: true,
    search: true,
  },
);

defineEmits<{
  filter: [];
  view: [];
  search: [];
}>();

const isEmpty = computed(() => props.empty != null);
const bodyRows = computed(() => (isEmpty.value ? [] : props.rows));
</script>

<template>
  <section class="g-data-grid">
    <header class="g-data-grid__toolbar">
      <span class="g-data-grid__title g-text-label-l">{{ title }}</span>
      <Button v-if="filter" family="icon" size="m" icon="filter" aria-label="Фильтр" @click="$emit('filter')" />
      <Button v-if="view" family="icon" size="m" icon="view-off" aria-label="Скрытые колонки" @click="$emit('view')" />
      <Button v-if="search" family="icon" size="m" icon="search" aria-label="Поиск" @click="$emit('search')" />
    </header>
    <DataTable
      kind="matrix"
      :columns="columns"
      :rows="bodyRows"
      :section="isEmpty ? undefined : section"
    />
    <div v-if="total && !isEmpty" class="g-data-grid__total">
      <span class="g-data-grid__total-label g-text-label-m">{{ total.label }}</span>
      <span v-for="(value, index) in total.values" :key="index" class="g-data-grid__total-value g-text-label-m">{{ value }}</span>
    </div>
    <div v-if="isEmpty && empty" class="g-data-grid__empty">
      <Icon name="view-off" />
      <span class="g-data-grid__empty-title g-text-label-l">{{ empty.title }}</span>
      <span class="g-data-grid__empty-copy g-text-body-m">{{ empty.supporting }}</span>
    </div>
  </section>
</template>
