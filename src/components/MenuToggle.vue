<script setup lang="ts">
import Icon from "./Icon.vue";

withDefaults(
  defineProps<{
    view?: "list" | "grid";
  }>(),
  { view: "list" },
);
const emit = defineEmits<{ "update:view": ["list" | "grid"] }>();
</script>

<template>
  <div class="g-menu-toggle" role="group" aria-label="Вид панелей">
    <button
      class="g-menu-toggle__btn"
      type="button"
      :data-selected="String(view === 'list')"
      :aria-pressed="view === 'list'"
      aria-label="Список"
      @click="emit('update:view', 'list')"
    >
      <Icon name="list-dashes" />
    </button>
    <button
      class="g-menu-toggle__btn"
      type="button"
      :data-selected="String(view === 'grid')"
      :aria-pressed="view === 'grid'"
      aria-label="Сетка"
      @click="emit('update:view', 'grid')"
    >
      <Icon name="grid" />
    </button>
  </div>
</template>
