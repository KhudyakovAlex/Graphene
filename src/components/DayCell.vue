<script setup lang="ts">
import { computed, ref } from "vue";

export type DayCellType = "default" | "today" | "range";
export type DayCellPreview = "enabled" | "hovered" | "focused" | "pressed";

const props = withDefaults(
  defineProps<{
    label: string;
    type?: DayCellType;
    /** Заморозка колонки витрины. Выбранный день календаря — preview="pressed". */
    preview?: DayCellPreview;
    disabled?: boolean;
    weekday?: boolean;
  }>(),
  { type: "default" },
);

const emit = defineEmits<{ click: [MouseEvent] }>();

const pressing = ref(false);
const pressedLook = computed(
  () => props.preview === "pressed" || (pressing.value && !props.preview && !props.disabled),
);
const textClass = computed(() => (pressedLook.value ? "g-text-label-m" : "g-text-body-m"));

function press(on: boolean) {
  if (props.preview || props.disabled) return;
  pressing.value = on;
}

function onClick(event: MouseEvent) {
  if (props.disabled) return;
  emit("click", event);
}
</script>

<template>
  <button
    class="g-day"
    :class="textClass"
    type="button"
    :disabled="disabled"
    :data-type="type"
    :data-state="disabled ? 'disabled' : undefined"
    :data-preview="preview"
    :data-weekday="weekday ? 'yes' : 'default'"
    @click="onClick"
    @pointerdown="press(true)"
    @pointerup="press(false)"
    @pointerleave="press(false)"
    @pointercancel="press(false)"
    @keydown.space="press(true)"
    @keyup.space="press(false)"
    @keydown.enter="press(true)"
    @keyup.enter="press(false)"
    @blur="press(false)"
  >
    {{ label }}
  </button>
</template>
