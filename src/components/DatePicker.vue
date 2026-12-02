<script setup lang="ts">
import { computed, ref, watch } from "vue";
import Button from "./Button.vue";
import Field from "./Field.vue";
import Month from "./Month.vue";
import { formatDate, parseDate } from "./calendar-date";

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    open?: boolean;
    label?: string;
    helper?: string;
    disabled?: boolean;
    readOnly?: boolean;
    today?: string;
  }>(),
  { modelValue: "", open: false },
);

const emit = defineEmits<{
  "update:modelValue": [string];
  "update:open": [boolean];
  apply: [string];
  cancel: [];
}>();

const now = new Date();
const viewYear = ref(now.getFullYear());
const viewMonth = ref(now.getMonth());
const view = ref<"days" | "years">("days");
const draft = ref(props.modelValue);

const locked = computed(() => props.disabled || props.readOnly);
const todayDate = computed(() => parseDate(props.today ?? "") ?? now);
const selected = computed(() => parseDate(draft.value));

function show(value: string) {
  const parsed = parseDate(value);
  if (!parsed) return;
  viewYear.value = parsed.getFullYear();
  viewMonth.value = parsed.getMonth();
  view.value = "days";
}

watch(
  () => props.modelValue,
  (value) => {
    draft.value = value;
    if (props.open) show(value);
  },
);

watch(
  () => props.open,
  (open) => {
    if (open) show(draft.value || props.modelValue);
  },
  { immediate: true },
);

function onType(value: string) {
  draft.value = value;
  if (!props.open) emit("update:modelValue", value);
  show(value);
}

function toggle() {
  if (locked.value) return;
  emit("update:open", !props.open);
}

function shift(delta: number) {
  if (view.value === "years") {
    viewYear.value += delta * 12;
    return;
  }
  const next = new Date(viewYear.value, viewMonth.value + delta, 1);
  viewYear.value = next.getFullYear();
  viewMonth.value = next.getMonth();
}

function pick(date: Date) {
  draft.value = formatDate(date);
}

function pickYear(year: number) {
  viewYear.value = year;
  view.value = "days";
}

function onApply() {
  const value = draft.value || props.modelValue;
  emit("update:modelValue", value);
  emit("apply", value);
  emit("update:open", false);
}

function onCancel() {
  draft.value = props.modelValue;
  emit("cancel");
  emit("update:open", false);
}
</script>

<template>
  <div class="g-picker">
    <Field
      kind="text"
      size="m"
      :label="label"
      :model-value="draft"
      placeholder="ДД.ММ.ГГГГ"
      :helper="helper"
      :state="disabled ? 'disabled' : readOnly ? 'read-only' : undefined"
      @update:model-value="onType"
    >
      <template #trailing>
        <Button
          class="g-picker__trigger"
          family="icon"
          size="m"
          icon="calendar"
          :state="locked ? 'disabled' : undefined"
          :aria-expanded="open && !locked ? 'true' : 'false'"
          aria-label="Календарь"
          @click.stop="toggle"
        />
      </template>
    </Field>
    <div v-if="open && !locked" class="g-picker__panel">
      <div class="g-picker__body">
        <Month
          :year="viewYear"
          :month="viewMonth"
          :view="view"
          :selected="selected"
          :today="todayDate"
          @pick="pick"
          @pick-year="pickYear"
          @shift="shift"
          @update:view="view = $event"
        />
      </div>
      <footer class="g-picker__footer">
        <Button family="secondary" size="m" @click="onCancel">Отменить</Button>
        <Button family="primary" size="m" @click="onApply">Применить</Button>
      </footer>
    </div>
  </div>
</template>
