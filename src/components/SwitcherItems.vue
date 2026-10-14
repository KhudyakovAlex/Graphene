<script setup lang="ts">
defineProps<{
  label: string;
  selected?: boolean;
  state?: "default" | "hover" | "focus" | "disabled";
}>();
defineEmits<{ "update:selected": [boolean] }>();
</script>

<template>
  <button
    class="g-switcher"
    type="button"
    :data-selected="String(!!selected)"
    :data-state="state"
    :disabled="state === 'disabled'"
    @click="$emit('update:selected', !selected)"
  >
    {{ label }}
  </button>
</template>
