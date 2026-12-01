<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    value: string;
    danger?: boolean;
    divider?: boolean;
  }>(),
  { danger: false, divider: true },
);
</script>

<template>
  <div class="g-prop">
    <span class="g-prop__label g-text-body-m">{{ label }}</span>
    <span class="g-prop__value g-text-body-m" :data-tone="danger ? 'danger' : undefined">{{ value }}</span>
    <span v-if="divider" class="g-prop__line" aria-hidden="true" />
  </div>
</template>
