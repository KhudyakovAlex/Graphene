<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import Button from "./Button.vue";
import Divider from "./Divider.vue";
import Month from "./Month.vue";
import { dayTime, formatDate, parseDate } from "./calendar-date";

const props = withDefaults(
  defineProps<{
    start?: string;
    end?: string;
    months?: number | "auto";
    today?: string;
  }>(),
  { months: "auto" },
);

const emit = defineEmits<{
  apply: [payload: { start: string; end: string }];
  cancel: [];
  "update:start": [string];
  "update:end": [string];
}>();

const root = ref<HTMLElement | null>(null);
const measuredCount = ref(5);
const draftStart = ref(props.start ?? "");
const draftEnd = ref(props.end ?? "");
const anchor = ref<Date | null>(null);
const origin = ref(windowOrigin(props.start));

const now = new Date();
const todayDate = computed(() => parseDate(props.today ?? "") ?? now);

let observer: ResizeObserver | null = null;
function measure(width: number) {
  if (width <= 0) return;
  // Ширина берётся у родителя: сама карточка сжимается по целым месяцам и не оставляет пустое поле.
  measuredCount.value = Math.max(1, Math.floor((width - 40) / 320));
}

onMounted(() => {
  const target = root.value?.parentElement ?? root.value;
  if (!target) return;
  measure(target.clientWidth);
  if (typeof ResizeObserver !== "undefined") {
    observer = new ResizeObserver((entries) => {
      for (const entry of entries) measure(entry.contentRect.width);
    });
    observer.observe(target);
  }
});

onBeforeUnmount(() => {
  observer?.disconnect();
  observer = null;
});

watch(
  () => props.start,
  (value) => {
    draftStart.value = value ?? "";
    origin.value = windowOrigin(value);
    anchor.value = null;
  },
);
watch(
  () => props.end,
  (value) => {
    draftEnd.value = value ?? "";
  },
);

const visibleCount = computed(() =>
  typeof props.months === "number" ? Math.max(1, Math.floor(props.months)) : measuredCount.value,
);

const monthsList = computed(() =>
  Array.from({ length: visibleCount.value }, (_, index) => {
    const date = new Date(origin.value.getFullYear(), origin.value.getMonth() + index, 1);
    return { key: `${date.getFullYear()}-${date.getMonth()}`, year: date.getFullYear(), month: date.getMonth() };
  }),
);
const rangeStart = computed(() => parseDate(draftStart.value));
const rangeEnd = computed(() => parseDate(draftEnd.value));
const caption = computed(() => {
  const start = rangeStart.value ? formatDate(rangeStart.value, "short") : draftStart.value;
  const end = rangeEnd.value ? formatDate(rangeEnd.value, "short") : draftEnd.value;
  if (!start && !end) return "";
  return `Выбранные даты ${start} - ${end}`;
});

function windowOrigin(value?: string) {
  const start = parseDate(value ?? "") ?? new Date();
  return new Date(start.getFullYear(), start.getMonth() - 2, 1);
}

function shift(delta: number) {
  origin.value = new Date(origin.value.getFullYear(), origin.value.getMonth() + delta, 1);
}

function pickYear(fromYear: number, toYear: number) {
  const diff = toYear - fromYear;
  if (diff === 0) return;
  origin.value = new Date(origin.value.getFullYear() + diff, origin.value.getMonth(), 1);
}

function pick(date: Date) {
  if (!anchor.value) {
    anchor.value = date;
    draftStart.value = formatDate(date);
    draftEnd.value = "";
    return;
  }
  let from = anchor.value;
  let to = date;
  if (dayTime(to) < dayTime(from)) [from, to] = [to, from];
  draftStart.value = formatDate(from);
  draftEnd.value = formatDate(to);
  anchor.value = null;
}

function onApply() {
  emit("update:start", draftStart.value);
  emit("update:end", draftEnd.value);
  emit("apply", { start: draftStart.value, end: draftEnd.value });
}

function onCancel() {
  draftStart.value = props.start ?? "";
  draftEnd.value = props.end ?? "";
  anchor.value = null;
  origin.value = windowOrigin(props.start);
  emit("cancel");
}
</script>

<template>
  <section ref="root" class="g-card">
    <div class="g-card__months">
      <Month
        v-for="(item, index) in monthsList"
        :key="item.key"
        :year="item.year"
        :month="item.month"
        :range-start="rangeStart"
        :range-end="rangeEnd"
        :today="todayDate"
        :prev="index === 0"
        :next="index === monthsList.length - 1"
        @pick="pick"
        @pick-year="pickYear(item.year, $event)"
        @shift="shift"
      />
    </div>
    <footer class="g-card__footer">
      <Divider orientation="horizontal" decorative />
      <div class="g-card__bar">
        <span class="g-card__range g-text-body-l">{{ caption }}</span>
        <div class="g-card__actions">
          <Button family="secondary" size="m" @click="onCancel">Отменить</Button>
          <Button family="primary" size="m" @click="onApply">Применить</Button>
        </div>
      </div>
    </footer>
  </section>
</template>
