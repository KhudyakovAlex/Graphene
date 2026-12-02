<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

const props = withDefaults(
  defineProps<{
    tone: "info" | "success" | "warning" | "danger";
    message: string;
    density?: "default" | "compact";
    close?: boolean;
  }>(),
  { density: "default", close: true },
);
defineEmits<{ close: [] }>();

const icon = computed((): IconName => `status-${props.tone}`);
const lines = computed(() => props.message.split("\n"));
</script>

<template>
  <div
    class="g-feedback"
    :role="tone === 'danger' ? 'alert' : 'status'"
    data-kind="notification"
    :data-tone="tone"
    :data-density="density"
  >
    <span class="g-feedback__icon" :data-tone="tone">
      <Icon :name="icon" />
    </span>
    <div class="g-feedback__text">
      <p v-for="(line, index) in lines" :key="index" class="g-text-body-s">{{ line }}</p>
    </div>
    <button v-if="close" class="g-feedback__close" type="button" aria-label="Закрыть" @click="$emit('close')">
      <Icon name="close" />
    </button>
  </div>
</template>
