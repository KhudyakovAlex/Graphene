<script setup lang="ts">
import { ref } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";
import { useMenuItem } from "./roving-tabindex";

const props = withDefaults(
  defineProps<{
    label: string;
    size?: "s" | "m" | "l";
    active?: boolean;
    state?: "disabled";
    preview?: "default" | "hover" | "focus";
    icon?: boolean;
    iconLeft?: IconName;
    iconRight?: IconName;
  }>(),
  { size: "l", icon: true },
);
const emit = defineEmits<{ "update:active": [boolean] }>();

const textClass: Record<"s" | "m" | "l", string> = {
  s: "g-text-body-s",
  m: "g-text-body-m",
  l: "g-text-body-l",
};

function activate() {
  if (props.state === "disabled") return;
  emit("update:active", true);
}

const root = ref<HTMLButtonElement | null>(null);
const { joined, tabindex } = useMenuItem(root, () => ({
  disabled: props.state === "disabled",
  selected: !!props.active,
}));
</script>

<template>
  <button
    ref="root"
    class="g-menu-item"
    type="button"
    :data-size="size"
    :data-active="String(!!active)"
    :data-state="state"
    :data-preview="preview"
    :disabled="state === 'disabled'"
    :role="joined ? 'menuitem' : undefined"
    :tabindex="tabindex"
    :aria-current="active ? 'true' : undefined"
    @click="activate"
  >
    <Icon v-if="icon && size === 's'" :name="iconLeft ?? 'arrows-vertical'" />
    <span :class="textClass[size]">{{ label }}</span>
    <span v-if="icon" class="g-menu-item__trail" aria-hidden="true">
      <Icon :name="iconRight ?? (size === 's' ? 'caret-right' : 'caret-down')" />
    </span>
  </button>
</template>
