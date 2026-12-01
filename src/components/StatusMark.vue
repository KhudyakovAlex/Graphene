<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

const props = defineProps<{
  type: "success" | "warning" | "danger" | "info" | "neutral";
  label?: string;
}>();

const icon = computed((): IconName | null =>
  props.type === "neutral" ? null : (`status-${props.type}` as IconName),
);
</script>

<template>
  <span class="g-status" :data-type="type">
    <span class="g-status__icon" :data-type="type" aria-hidden="true">
      <Icon v-if="icon" :name="icon" />
    </span>
    <span v-if="label" class="g-text-body-m">{{ label }}</span>
  </span>
</template>
