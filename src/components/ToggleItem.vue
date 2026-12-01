<script setup lang="ts">
import Icon from "./Icon.vue";

const props = defineProps<{
  on?: boolean;
  state?: "disabled" | "read-only";
  preview?: "default" | "hover" | "focus";
}>();
const emit = defineEmits<{ "update:on": [boolean] }>();

function activate() {
  if (props.state === "disabled" || props.state === "read-only") return;
  emit("update:on", !props.on);
}
</script>

<template>
  <button
    class="g-toggle"
    type="button"
    role="switch"
    :data-on="String(!!on)"
    :data-state="state"
    :data-preview="preview"
    :disabled="state === 'disabled'"
    :aria-checked="!!on"
    :aria-readonly="state === 'read-only' ? 'true' : undefined"
    @click="activate"
  >
    <span class="g-toggle__knob" aria-hidden="true">
      <Icon :name="on ? 'check' : 'close'" />
    </span>
  </button>
</template>
