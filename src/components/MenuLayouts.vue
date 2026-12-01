<script setup lang="ts">
import Button from "./Button.vue";

withDefaults(
  defineProps<{
    title?: string;
    current?: string;
    extra?: string;
  }>(),
  { title: "Расклады", current: "Диспетчер", extra: "Раскладка 1" },
);
const emit = defineEmits<{
  select: ["current" | "extra"];
  add: [];
}>();
</script>

<template>
  <div class="g-menu-layouts">
    <div class="g-menu-layouts__title g-text-body-m">{{ title }}</div>
    <div class="g-menu-layouts__items">
      <Button family="secondary" size="m" @click="emit('select', 'current')">{{ current }}</Button>
      <Button family="secondary" size="m" @click="emit('select', 'extra')">{{ extra }}</Button>
      <Button
        family="secondary"
        size="m"
        :text="false"
        icon="add"
        aria-label="Добавить раскладку"
        @click="emit('add')"
      />
    </div>
  </div>
</template>
