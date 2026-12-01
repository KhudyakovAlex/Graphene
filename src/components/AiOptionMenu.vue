<script setup lang="ts">
import { ref } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";
import { useMenuItem } from "./roving-tabindex";

const props = withDefaults(
  defineProps<{
    title: string;
    icon?: IconName;
    state?: "default" | "active";
  }>(),
  { icon: "stack", state: "default" },
);

const root = ref<HTMLButtonElement | null>(null);
const { joined, tabindex } = useMenuItem(root, () => ({
  disabled: false,
  selected: props.state === "active",
}));
</script>

<template>
  <button
    ref="root"
    class="g-ai-option"
    type="button"
    :data-state="state === 'active' ? 'active' : undefined"
    :role="joined ? 'menuitem' : undefined"
    :tabindex="tabindex"
    :aria-current="state === 'active' ? 'true' : undefined"
  >
    <Icon class="g-ai-option__icon" :name="icon" />
    <span class="g-ai-option__title g-text-label-m">{{ title }}</span>
  </button>
</template>
