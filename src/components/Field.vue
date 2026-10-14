<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";

type Kind = "text" | "text-leftlabel" | "screen-name" | "textarea" | "select";
type State = "default" | "disabled" | "error" | "hover" | "focus" | "error-focus" | "read-only";

const props = withDefaults(
  defineProps<{
    kind?: Kind;
    size?: "m" | "s";
    state?: State;
    filled?: boolean;
    label?: string;
    modelValue?: string;
    placeholder?: string;
    helper?: string;
    required?: boolean;
    options?: string[];
  }>(),
  { kind: "text", size: "m", state: "default", filled: false, modelValue: "", options: () => [] },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();
const locked = computed(() => props.state === "disabled" || props.state === "read-only");
</script>

<template>
  <label class="g-field" :data-kind="kind" :data-size="size" :data-state="state">
    <span v-if="kind !== 'screen-name' && label" class="g-field__label">
      {{ label }}
      <span v-if="required" class="g-field__required">*</span>
    </span>
    <span class="g-field__box">
      <textarea
        v-if="kind === 'textarea'"
        class="g-field__area"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="state === 'disabled'"
        :readonly="state === 'read-only'"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />
      <select
        v-else-if="kind === 'select'"
        class="g-field__control"
        :value="modelValue"
        :disabled="locked"
        @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      >
        <option v-if="placeholder" value="" :disabled="filled">{{ placeholder }}</option>
        <option v-for="option in options" :key="option" :value="option">{{ option }}</option>
      </select>
      <input
        v-else
        class="g-field__control"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="state === 'disabled'"
        :readonly="state === 'read-only'"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <Icon v-if="kind === 'select'" name="caret-down" />
    </span>
    <span v-if="helper && kind !== 'screen-name'" class="g-field__helper">{{ helper }}</span>
  </label>
</template>
