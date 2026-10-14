<script setup lang="ts">
defineProps<{
  selected?: boolean;
  size?: 16 | 24;
  state?: "default" | "hover" | "focus" | "disabled" | "read-only";
}>();
defineEmits<{ "update:selected": [boolean] }>();
</script>

<template>
  <button
    class="g-radio"
    type="button"
    role="radio"
    :data-size="size ?? 16"
    :data-selected="String(!!selected)"
    :data-state="state"
    :disabled="state === 'disabled'"
    :aria-checked="!!selected"
    @click="$emit('update:selected', true)"
  />
</template>
