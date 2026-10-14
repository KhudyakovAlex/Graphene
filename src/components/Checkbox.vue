<script setup lang="ts">
import Icon from "./Icon.vue";

defineProps<{ selected?: boolean; state?: "default" | "hover" | "focus" | "disabled" | "read-only" }>();
defineEmits<{ "update:selected": [boolean] }>();
</script>

<template>
  <button
    class="g-check"
    type="button"
    :data-selected="String(!!selected)"
    :data-state="state"
    :disabled="state === 'disabled'"
    :aria-checked="!!selected"
    role="checkbox"
    @click="$emit('update:selected', !selected)"
  >
    <Icon v-if="selected" name="check" />
  </button>
</template>
