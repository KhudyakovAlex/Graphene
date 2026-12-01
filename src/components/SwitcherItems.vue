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
  { iconName: "calendar" },
);
const emit = defineEmits<{ "update:selected": [boolean] }>();

function activate() {
  if (props.state === "disabled") return;
  emit("update:selected", !props.selected);
}
</script>

<template>
  <button
    class="g-switcher g-text-button-s"
    type="button"
    :data-selected="String(!!selected)"
    :data-state="state"
    :data-preview="preview"
    :disabled="state === 'disabled'"
    @click="activate"
  >
    <Icon v-if="icon" :name="iconName" />
    {{ label }}
  </button>
</template>
