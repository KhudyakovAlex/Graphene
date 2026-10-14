<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";

const props = defineProps<{
  tone: "info" | "success" | "warning" | "danger";
  title?: string;
  message: string;
  close?: boolean;
}>();
defineEmits<{ close: [] }>();
const canClose = computed(() => props.tone !== "danger" && props.close === true);
</script>

<template>
  <div class="g-note" data-kind="banner" :data-tone="tone">
    <div>
      <strong v-if="title">{{ title }}</strong>
      <div>{{ message }}</div>
    </div>
    <button v-if="canClose" class="g-note__close g-button" data-family="icon" data-size="s" type="button" @click="$emit('close')">
      <Icon name="close" />
    </button>
  </div>
</template>
