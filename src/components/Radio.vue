<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    selected?: boolean;
    size?: 16 | 24;
    state?: "disabled" | "read-only";
    preview?: "default" | "hover" | "focus";
  }>(),
  { size: 16 },
);
const emit = defineEmits<{ "update:selected": [boolean] }>();

function activate() {
  if (props.state === "disabled" || props.state === "read-only") return;
  emit("update:selected", true);
}
</script>

<template>
  <button
    class="g-radio"
    type="button"
    role="radio"
    :data-size="size"
    :data-selected="String(!!selected)"
    :data-state="state"
    :data-preview="preview"
    :disabled="state === 'disabled'"
    :aria-checked="!!selected"
    :aria-readonly="state === 'read-only' ? 'true' : undefined"
    @click="activate"
  >
    <span v-if="selected" class="g-radio__dot" aria-hidden="true" />
  </button>
</template>
