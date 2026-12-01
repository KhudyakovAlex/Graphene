<script setup lang="ts">
import PropertyRow from "./PropertyRow.vue";

export type PropertyItem = {
  label: string;
  value: string;
  danger?: boolean;
};

defineProps<{
  title: string;
  rows: PropertyItem[];
}>();
</script>

<template>
  <section class="g-prop-list">
    <header class="g-prop-list__head">
      <span class="g-text-label-l">{{ title }}</span>
    </header>
    <PropertyRow
      v-for="(row, index) in rows"
      :key="row.label"
      :label="row.label"
      :value="row.value"
      :danger="row.danger"
      :divider="index < rows.length - 1"
    />
  </section>
</template>
