<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    modelValue: number;
    min: number;
    max: number;
    step?: number;
    orientation?: "horizontal" | "vertical";
    disabled?: boolean;
    readOnly?: boolean;
    /** Заморозка колонки витрины. Данные — disabled и readOnly. */
    preview?: "default" | "hover";
    ariaLabel?: string;
  }>(),
  { step: 1, orientation: "horizontal" },
);
const emit = defineEmits<{ "update:modelValue": [number] }>();

const isDisabled = computed(() => props.disabled);
const isReadOnly = computed(() => !isDisabled.value && props.readOnly);
const pos = computed(() => {
  const span = props.max - props.min;
  if (span <= 0) return 0;
  return Math.max(0, Math.min(100, ((props.modelValue - props.min) / span) * 100));
});

function onInput(event: Event) {
  const input = event.target as HTMLInputElement;
  if (isDisabled.value || isReadOnly.value) {
    input.value = String(props.modelValue);
    return;
  }
  emit("update:modelValue", Number(input.value));
}

let dragging = false;

function snap(raw: number) {
  const step = props.step > 0 ? props.step : 1;
  const steps = Math.round((raw - props.min) / step);
  return Math.min(props.max, Math.max(props.min, props.min + steps * step));
}

/** Native range only tracks its horizontal axis. The vertical assembly is 24px wide, so that axis jumps. Follow the thumb along the height instead. */
function valueFromPointer(event: PointerEvent) {
  const el = event.currentTarget as HTMLElement;
  const rect = el.getBoundingClientRect();
  const thumb = Number.parseFloat(getComputedStyle(el).getPropertyValue("--space-12")) || 0;
  const travel = Math.max(1, rect.height - thumb);
  const along = rect.bottom - event.clientY - thumb / 2;
  const ratio = Math.min(1, Math.max(0, along / travel));
  return snap(props.min + ratio * (props.max - props.min));
}

function onPointerDown(event: PointerEvent) {
  if (props.orientation !== "vertical" || isDisabled.value || isReadOnly.value) return;
  const el = event.currentTarget as HTMLElement;
  dragging = true;
  el.setPointerCapture(event.pointerId);
  el.querySelector("input")?.focus();
  emit("update:modelValue", valueFromPointer(event));
}

function onPointerMove(event: PointerEvent) {
  if (!dragging || props.orientation !== "vertical") return;
  emit("update:modelValue", valueFromPointer(event));
}

function onPointerUp() {
  dragging = false;
}
</script>

<template>
  <div
    class="g-slider"
    :data-orientation="orientation"
    :data-preview="preview"
    :data-disabled="isDisabled ? '' : undefined"
    :data-readonly="isReadOnly ? '' : undefined"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerUp"
  >
    <div class="g-slider__rail" aria-hidden="true" />
    <span class="g-slider__thumb" aria-hidden="true" :style="{ '--g-slider-pos': pos }" />
    <input
      class="g-slider__input"
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      :disabled="isDisabled"
      :aria-readonly="isReadOnly ? 'true' : undefined"
      :aria-orientation="orientation"
      :aria-label="ariaLabel"
      @input="onInput"
    />
  </div>
</template>
