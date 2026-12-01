<script setup lang="ts">
import { ref } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";
import { useMenuItem } from "./roving-tabindex";

const props = withDefaults(
  defineProps<{
    title: string;
    sub: string;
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
    class="g-ctx-option"
    type="button"
    :data-state="state === 'active' ? 'active' : undefined"
    :role="joined ? 'menuitem' : undefined"
    :tabindex="tabindex"
    :aria-current="state === 'active' ? 'true' : undefined"
  >
    <Icon class="g-ctx-option__icon" :name="icon" />
    <span class="g-ctx-option__text">
      <span class="g-ctx-option__title g-text-label-m">{{ title }}</span>
      <span class="g-ctx-option__sub g-text-body-s">{{ sub }}</span>
    </span>
    <Icon v-if="state === 'active'" class="g-ctx-option__check" name="check" />
  </button>
</template>
