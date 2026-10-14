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
  }>(),
  { step: 1, orientation: "horizontal" },
);
const emit = defineEmits<{ "update:modelValue": [number] }>();
const pos = computed(() => ((props.modelValue - props.min) / (props.max - props.min)) * 100);
</script>

<template>
  <div class="g-slider" :data-orientation="orientation">
    <div class="g-slider__rail" />
    <button
      class="g-slider__thumb"
      type="button"
      :disabled="disabled"
      :style="orientation === 'vertical' ? { bottom: pos + '%' } : { left: pos + '%' }"
    />
    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      :disabled="disabled || readOnly"
      @input="emit('update:modelValue', Number(($event.target as HTMLInputElement).value))"
    />
  </div>
</template>
