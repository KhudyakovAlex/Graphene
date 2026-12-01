<script setup lang="ts">
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

const props = withDefaults(
  defineProps<{
    label: string;
    selected?: boolean;
    icon?: boolean;
    iconName?: IconName;
    state?: "disabled";
    preview?: "default" | "hover" | "focus";
  }>(),
  { icon: true },
);
const emit = defineEmits<{ "update:selected": [boolean] }>();

function activate() {
  if (props.state === "disabled") return;
  emit("update:selected", true);
}
</script>

<template>
  <button
    class="g-tab"
    type="button"
    role="tab"
    :data-selected="String(!!selected)"
    :data-state="state"
    :data-preview="preview"
    :disabled="state === 'disabled'"
    :aria-selected="!!selected"
    @click="activate"
  >
    <Icon v-if="icon" :name="iconName ?? 'settings'" />
    <span class="g-text-button-l">{{ label }}</span>
  </button>
</template>
