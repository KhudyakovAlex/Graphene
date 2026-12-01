<script setup lang="ts">
import Icon from "./Icon.vue";

const props = defineProps<{
  selected?: boolean;
  state?: "disabled" | "read-only";
  preview?: "default" | "hover" | "focus";
}>();
const emit = defineEmits<{ "update:selected": [boolean] }>();

function activate() {
  if (props.state === "disabled" || props.state === "read-only") return;
  emit("update:selected", !props.selected);
}
</script>

<template>
  <button
    class="g-check"
    type="button"
    role="checkbox"
    :data-selected="String(!!selected)"
    :data-state="state"
    :data-preview="preview"
    :disabled="state === 'disabled'"
    :aria-checked="!!selected"
    :aria-readonly="state === 'read-only' ? 'true' : undefined"
    @click="activate"
  >
    <span class="g-check__box" aria-hidden="true">
      <Icon v-if="selected" name="check" />
    </span>
  </button>
</template>
