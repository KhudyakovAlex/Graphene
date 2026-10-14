<script setup lang="ts">
defineProps<{ on?: boolean; state?: "default" | "hover" | "focus" | "disabled" | "read-only" }>();
defineEmits<{ "update:on": [boolean] }>();
</script>

<template>
  <button
    class="g-toggle"
    type="button"
    role="switch"
    :data-on="String(!!on)"
    :data-state="state"
    :disabled="state === 'disabled'"
    :aria-checked="!!on"
    @click="$emit('update:on', !on)"
  >
    <span class="g-toggle__knob" />
  </button>
</template>
