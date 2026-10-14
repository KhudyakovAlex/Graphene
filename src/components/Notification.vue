<script setup lang="ts">
import Icon from "./Icon.vue";

withDefaults(
  defineProps<{
    tone: "info" | "success" | "warning" | "danger";
    message: string;
    close?: boolean;
    density?: "default" | "compact";
  }>(),
  { close: true, density: "default" },
);
defineEmits<{ close: [] }>();
</script>

<template>
  <div class="g-note" role="status" data-kind="notification" :data-tone="tone" :data-density="density">
    <span>{{ message }}</span>
    <button v-if="close" class="g-note__close g-button" data-family="icon" data-size="s" type="button" @click="$emit('close')">
      <Icon name="close" />
    </button>
  </div>
</template>
