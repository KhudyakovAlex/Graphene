<script setup lang="ts">
import Button from "./Button.vue";

withDefaults(
  defineProps<{
    type: "warning" | "danger" | "info";
    position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
    title?: string;
    events?: string[];
  }>(),
  { position: "bottom-right" },
);

const emit = defineEmits<{
  dismiss: [index: number];
}>();
</script>

<template>
  <div class="g-marker" :data-type="type" :data-position="position">
    <span class="g-marker__pin" aria-hidden="true">
      <span class="g-marker__ring" />
      <span class="g-marker__dot" />
    </span>
    <div class="g-marker__card">
      <div v-if="title" class="g-marker__head g-text-display-s">{{ title }}</div>
      <div v-for="(item, index) in events" :key="index" class="g-marker__row">
        <span class="g-text-body-m">{{ item }}</span>
        <Button
          class="g-marker__close"
          family="windows"
          size="m"
          aria-label="Закрыть"
          @click="emit('dismiss', index)"
        />
      </div>
      <slot />
    </div>
    <!-- Плечо: Vector 1851 и Line 59, 08 Marker. Локально вправо-вниз от центра пина; позиция зеркалит. -->
    <svg class="g-marker__stem" viewBox="0 0 83 34" fill="none" aria-hidden="true">
      <path d="M14 14H63.588" stroke="currentColor" stroke-width="2" />
      <path d="M62.88 13.73L82.6 33.45" stroke="currentColor" stroke-width="2" />
    </svg>
  </div>
</template>
