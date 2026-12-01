<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

const props = defineProps<{
  name: "hand" | "astro" | "yes" | "no";
  label?: string;
}>();

const defaults: Record<"hand" | "astro" | "yes" | "no", { label: string; icon?: IconName }> = {
  hand: { label: "Ручное", icon: "hand" },
  astro: { label: "Астро", icon: "sunrise" },
  yes: { label: "Да" },
  no: { label: "Нет" },
};

const icon = computed(() => defaults[props.name].icon);
const text = computed(() => props.label ?? defaults[props.name].label);
</script>

<template>
  <span class="g-label g-text-button-s" :data-name="name">
    <Icon v-if="icon" class="g-label__icon" :name="icon" />
    <span>{{ text }}</span>
  </span>
</template>
