<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, useId, watch } from "vue";
import Icon from "./Icon.vue";
import SelectMenu, { type SelectMenuItem } from "./SelectMenu.vue";
import type { IconName } from "./icons";

type Kind = "text" | "text-leftlabel" | "screen-name" | "textarea" | "select";
type State = "disabled" | "error" | "read-only";
type Preview = "default" | "hover" | "focus";

const props = withDefaults(
  defineProps<{
    kind?: Kind;
    size?: "l" | "m" | "s";
    state?: State;
    /** Заморозка колонки витрины. error-focus — это state="error" и preview="focus". */
    preview?: Preview;
    filled?: boolean;
    label?: string;
    modelValue?: string;
    placeholder?: string;
    helper?: string;
    required?: boolean;
    icon?: IconName;
    options?: string[];
  }>(),
  { kind: "text", size: "m", filled: false, modelValue: "", options: () => [] },
);

const emit = defineEmits<{ "update:modelValue": [string] }>();
const uid = useId();
const rootEl = ref<HTMLElement | null>(null);
const boxEl = ref<HTMLButtonElement | null>(null);
const menuEl = ref<{ focusActive: () => void } | null>(null);
const open = ref(false);
const focused = ref(false);
const locked = computed(() => props.state === "disabled" || props.state === "read-only");
const valueStyle = computed(() => {
  if (props.kind === "screen-name" || props.size === "l") return "g-text-body-l";
  if (props.size === "s") return "g-text-body-s";
  return "g-text-body-m";
});
const labelStyle = computed(() => (props.size === "l" ? "g-text-label-m" : "g-text-label-s"));
const caretName = computed((): IconName => {
  if (props.state === "disabled" || props.state === "read-only") return "caret-down";
  return open.value || focused.value || props.preview === "focus" ? "caret-up" : "caret-down";
});
const menuItems = computed((): SelectMenuItem[] =>
  props.options.map((label) => ({ label, state: label === props.modelValue ? "active" : undefined })),
);
const describedBy = computed(() =>
  props.helper && props.kind !== "screen-name" ? `${uid}-helper` : undefined,
);
const labelId = computed(() =>
  props.label && props.kind !== "screen-name" ? `${uid}-label` : undefined,
);
const invalid = computed(() => props.state === "error");
const ariaRequired = computed(() =>
  props.required && props.kind !== "screen-name" ? "true" : undefined,
);

watch(
  () => props.state,
  (state) => {
    if (state === "disabled" || state === "read-only") open.value = false;
  },
);

watch(open, (value) => {
  if (!value) return;
  nextTick(() => menuEl.value?.focusActive());
});

function toggleMenu() {
  if (props.kind !== "select" || locked.value) return;
  open.value = !open.value;
}

function pickOption(label: string) {
  if (locked.value) return;
  emit("update:modelValue", label);
  open.value = false;
  nextTick(() => boxEl.value?.focus());
}

function onValueInput(event: Event) {
  const control = event.target as HTMLInputElement | HTMLTextAreaElement;
  if (locked.value) {
    control.value = props.modelValue;
    return;
  }
  emit("update:modelValue", control.value);
}

function onBoxKey(event: KeyboardEvent) {
  if (props.kind !== "select" || locked.value) return;
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  event.preventDefault();
  if (!open.value) open.value = true;
  else menuEl.value?.focusActive();
}

function onEscape(event: KeyboardEvent) {
  if (!open.value) return;
  event.stopPropagation();
  open.value = false;
  nextTick(() => boxEl.value?.focus());
}

function onFocusIn() {
  focused.value = true;
}

function closeIfOutside(target: EventTarget | null) {
  const root = rootEl.value;
  if (target instanceof Node && root?.contains(target)) return;
  focused.value = false;
  open.value = false;
}

function onFocusOut(event: FocusEvent) {
  closeIfOutside(event.relatedTarget);
}

function onDocPointerDown(event: Event) {
  if (!open.value) return;
  closeIfOutside(event.target);
}

onMounted(() => {
  if (props.kind === "select") document.addEventListener("pointerdown", onDocPointerDown, true);
});
onUnmounted(() => document.removeEventListener("pointerdown", onDocPointerDown, true));
</script>

<template>
  <component
    :is="kind === 'select' ? 'div' : 'label'"
    ref="rootEl"
    class="g-field"
    :data-kind="kind"
    :data-size="size"
    :data-state="state"
    :data-preview="preview"
    :data-open="kind === 'select' && open ? 'true' : undefined"
    :data-filled="filled || modelValue ? 'true' : 'false'"
    @focusin="kind === 'select' ? onFocusIn() : undefined"
    @focusout="kind === 'select' ? onFocusOut($event) : undefined"
    @keydown.esc="onEscape"
  >
    <span v-if="kind !== 'screen-name' && label" :id="labelId" class="g-field__label" :class="labelStyle">
      <span class="g-field__label-text">{{ label }}</span>
      <span v-if="required" class="g-field__required" :class="labelStyle">*</span>
    </span>
    <span class="g-field__column">
      <button
        v-if="kind === 'select'"
        ref="boxEl"
        type="button"
        class="g-field__box"
        :disabled="state === 'disabled'"
        :aria-expanded="open ? 'true' : 'false'"
        :aria-invalid="invalid ? 'true' : undefined"
        :aria-describedby="describedBy"
        :aria-required="ariaRequired"
        :aria-labelledby="labelId"
        aria-haspopup="listbox"
        @click="toggleMenu"
        @keydown="onBoxKey"
      >
        <span class="g-field__control" :class="valueStyle" :data-empty="modelValue ? undefined : 'true'">{{ modelValue || placeholder }}</span>
        <span class="g-field__caret" aria-hidden="true">
          <Icon :name="caretName" />
        </span>
      </button>
      <span v-else class="g-field__box">
        <textarea
          v-if="kind === 'textarea'"
          class="g-field__area"
          :class="valueStyle"
          :value="modelValue"
          :placeholder="placeholder"
          :disabled="state === 'disabled'"
          :readonly="state === 'read-only'"
          :aria-invalid="invalid ? 'true' : undefined"
          :aria-describedby="describedBy"
          :aria-labelledby="labelId"
          :aria-required="ariaRequired"
          @input="onValueInput"
        />
        <input
          v-else
          class="g-field__control"
          :class="valueStyle"
          :value="modelValue"
          :placeholder="placeholder"
          :disabled="state === 'disabled'"
          :readonly="state === 'read-only'"
          :aria-invalid="invalid ? 'true' : undefined"
          :aria-describedby="describedBy"
          :aria-labelledby="labelId"
          :aria-required="ariaRequired"
          @input="onValueInput"
        />
        <slot name="trailing">
          <span v-if="icon" class="g-field__caret" aria-hidden="true">
            <Icon :name="icon" />
          </span>
        </slot>
      </span>
      <SelectMenu
        v-if="kind === 'select' && open"
        ref="menuEl"
        :size="size"
        :label="label"
        :items="menuItems"
        @mousedown.prevent
        @select="pickOption"
      />
      <span v-if="helper && kind !== 'screen-name'" :id="describedBy" class="g-field__helper g-text-body-s">{{ helper }}</span>
    </span>
  </component>
</template>
