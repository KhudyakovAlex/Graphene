<script setup lang="ts">
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

const props = withDefaults(
  defineProps<{
    label: string;
    icon?: IconName;
    density?: "expanded" | "collapsed";
    state?: "disabled";
    /** Текущий экран. Не заливка: Pressed виден, только пока пункт зажат. */
    current?: boolean;
    preview?: "default" | "hover" | "focus" | "pressed";
  }>(),
  { density: "expanded", icon: "map" },
);
const emit = defineEmits<{ click: [] }>();

function activate() {
  if (props.state === "disabled") return;
  emit("click");
}
</script>

<template>
  <button
    class="g-nav"
    type="button"
    :data-density="density"
    :data-state="state"
    :data-preview="preview"
    :disabled="state === 'disabled'"
    :aria-label="density === 'collapsed' ? label : undefined"
    :aria-current="current ? 'page' : undefined"
    @click="activate"
  >
    <Icon :name="icon" />
    <span v-if="density === 'expanded'" class="g-text-button-s">{{ label }}</span>
  </button>
</template>
