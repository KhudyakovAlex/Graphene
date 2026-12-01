<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

const props = withDefaults(
  defineProps<{
    tone: "info" | "success" | "warning" | "danger";
    message: string;
    close?: boolean;
  }>(),
  { close: false },
);
defineEmits<{ close: [] }>();

const icon = computed((): IconName => `status-${props.tone}`);
const lines = computed(() => props.message.split("\n"));
const showClose = computed(() => props.close && props.tone !== "danger");
</script>

<template>
  <div class="g-feedback" data-kind="banner" :data-tone="tone">
    <span class="g-feedback__icon" :data-tone="tone">
      <Icon :name="icon" />
    </span>
    <div class="g-feedback__text">
      <p v-for="(line, index) in lines" :key="index" class="g-text-body-s">{{ line }}</p>
    </div>
    <button v-if="showClose" class="g-feedback__close" type="button" aria-label="Закрыть" @click="$emit('close')">
      <Icon name="close" />
    </button>
  </div>
</template>
