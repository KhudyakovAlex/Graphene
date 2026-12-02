<script setup lang="ts">
import { computed, nextTick, ref, watch } from "vue";
import Button from "./Button.vue";
import DayCell from "./DayCell.vue";
import { MONTHS, WEEKDAYS, dayTime, formatDate, monthCells, yearWindow } from "./calendar-date";
import { useKeyedRoving, type RovingEntry } from "./roving-tabindex";

export type MonthView = "days" | "years";

const props = withDefaults(
  defineProps<{
    year: number;
    month: number;
    view?: MonthView;
    selected?: Date | null;
    rangeStart?: Date | null;
    rangeEnd?: Date | null;
    today?: Date | null;
    prev?: boolean;
    next?: boolean;
  }>(),
  { view: "days", selected: null, rangeStart: null, rangeEnd: null, today: null, prev: true, next: true },
);

const emit = defineEmits<{
  pick: [date: Date];
  "pick-year": [year: number];
  shift: [delta: number];
  "update:view": [MonthView];
}>();

const view = ref<MonthView>(props.view);
const yearAnchor = ref(props.year);
watch(
  () => props.view,
  (next) => {
    view.value = next;
    if (next === "years") yearAnchor.value = props.year;
  },
);
watch(
  () => props.year,
  (next) => {
    yearAnchor.value = next;
  },
);

const showPrev = computed(() => props.prev || view.value === "years");
const showNext = computed(() => props.next || view.value === "years");
const caption = computed(() => `${MONTHS[props.month]} ${props.year}`);
const cells = computed(() =>
  monthCells(props.year, props.month).map((date) => (date ? { date, ...visual(date) } : null)),
);
const years = computed(() => {
  const list = yearWindow(yearAnchor.value);
  return [list.slice(0, 3), list.slice(3, 6), list.slice(6, 9), list.slice(9, 12)];
});
const weeks = computed(() => {
  const rows: Array<Array<(typeof cells.value)[number]>> = [];
  for (let index = 0; index < cells.value.length; index += 7) rows.push(cells.value.slice(index, index + 7));
  return rows;
});
const dayNodes = computed<RovingEntry[]>(() => {
  const list: RovingEntry[] = [];
  cells.value.forEach((cell, index) => {
    if (!cell) return;
    list.push({
      key: String(dayTime(cell.date)),
      selected: cell.preview === "pressed",
      current: cell.type === "today",
      row: Math.floor(index / 7),
      col: index % 7,
    });
  });
  return list;
});
const yearNodes = computed<RovingEntry[]>(() =>
  years.value.flatMap((row, rowIndex) =>
    row.map((item, col) => ({
      key: String(item),
      selected: item === props.year,
      row: rowIndex,
      col,
    })),
  ),
);
const gridItems = computed(() => (view.value === "days" ? dayNodes.value : yearNodes.value));
const roving = useKeyedRoving(gridItems);

function toggleView() {
  const next: MonthView = view.value === "days" ? "years" : "days";
  if (next === "years") yearAnchor.value = props.year;
  view.value = next;
  emit("update:view", next);
}

function onShift(delta: number) {
  if (view.value === "years") {
    yearAnchor.value += delta * 12;
    return;
  }
  emit("shift", delta);
}

function dayToken(date: Date) {
  return String(dayTime(date));
}

async function movePage(delta: number) {
  if (view.value === "years") {
    const current = Number(roving.activeKey.value);
    const token = String(current + delta * 12);
    onShift(delta);
    await nextTick();
    if (yearNodes.value.some((item) => item.key === token)) roving.focusKey(token);
    return;
  }
  const time = Number(roving.activeKey.value);
  if (!Number.isFinite(time)) return;
  const date = new Date(time);
  const nextMonth = new Date(date.getFullYear(), date.getMonth() + delta, 1);
  const last = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate();
  const token = dayToken(new Date(nextMonth.getFullYear(), nextMonth.getMonth(), Math.min(date.getDate(), last)));
  emit("shift", delta);
  await nextTick();
  if (dayNodes.value.some((item) => item.key === token)) roving.focusKey(token);
}

function onGridKey(event: KeyboardEvent) {
  if (event.key === "PageUp" || event.key === "PageDown") {
    event.preventDefault();
    void movePage(event.key === "PageUp" ? -1 : 1);
    return;
  }
  roving.onGridKey(event);
}

function chooseYear(year: number) {
  view.value = "days";
  emit("update:view", "days");
  emit("pick-year", year);
}

function visual(date: Date) {
  const time = dayTime(date);
  const start = props.rangeStart ? dayTime(props.rangeStart) : null;
  const end = props.rangeEnd ? dayTime(props.rangeEnd) : null;
  const selected = props.selected ? dayTime(props.selected) : null;
  const today = props.today ? dayTime(props.today) === time : false;
  const weekday = (date.getDay() + 6) % 7 >= 5;
  const inRange = start != null && end != null && time > start && time <= end;
  const type = inRange ? "range" : today ? "today" : "default";
  const isStart = start != null && time === start;
  const isEnd = end != null && time === end && end !== start;
  const isSelected = selected != null && time === selected && start == null;
  const preview = isStart || isEnd || isSelected ? "pressed" : undefined;
  return { type, preview, weekday, label: String(date.getDate()), ariaLabel: formatDate(date) } as const;
}
</script>

<template>
  <div class="g-month-box">
    <div class="g-month-box__nav">
      <Button
        v-show="showPrev"
        family="arrow"
        size="l"
        direction="left"
        aria-label="Назад"
        @click="onShift(-1)"
      />
      <span v-if="!showPrev" class="g-month-box__nav-slot" />
      <button class="g-month-box__caption g-text-display-s" type="button" @click="toggleView">
        {{ caption }}
      </button>
      <Button
        v-show="showNext"
        family="arrow"
        size="l"
        direction="right"
        aria-label="Вперёд"
        @click="onShift(1)"
      />
      <span v-if="!showNext" class="g-month-box__nav-slot" />
    </div>
    <template v-if="view === 'days'">
      <div class="g-month g-month--head">
        <span v-for="name in WEEKDAYS" :key="name" class="g-month__wd g-text-label-m">{{ name }}</span>
      </div>
      <div class="g-month-days" role="grid" tabindex="-1" :aria-label="caption" @keydown="onGridKey">
        <div v-for="(week, rowIndex) in weeks" :key="rowIndex" class="g-month__row" role="row">
          <template v-for="(cell, colIndex) in week" :key="`${rowIndex}-${colIndex}`">
            <span v-if="!cell" class="g-day-empty" role="presentation" />
            <DayCell
              v-else
              :ref="(el) => roving.setEl(dayToken(cell.date), el)"
              :label="cell.label"
              :type="cell.type"
              :preview="cell.preview"
              :weekday="cell.weekday"
              :tabindex="roving.tabindex(dayToken(cell.date))"
              role="gridcell"
              :aria-label="cell.ariaLabel"
              :aria-selected="cell.preview === 'pressed' ? 'true' : 'false'"
              :aria-current="cell.type === 'today' ? 'date' : undefined"
              :aria-rowindex="rowIndex + 1"
              :aria-colindex="colIndex + 1"
              @click="emit('pick', cell.date)"
            />
          </template>
        </div>
      </div>
    </template>
    <div v-else class="g-years" role="grid" tabindex="-1" aria-label="Годы" @keydown="onGridKey">
      <div v-for="(row, rowIndex) in years" :key="rowIndex" class="g-years__row" role="row">
        <button
          v-for="(item, colIndex) in row"
          :key="item"
          :ref="(el) => roving.setEl(String(item), el)"
          class="g-year g-text-button-s"
          type="button"
          role="gridcell"
          :tabindex="roving.tabindex(String(item))"
          :aria-selected="item === year ? 'true' : 'false'"
          :aria-rowindex="rowIndex + 1"
          :aria-colindex="colIndex + 1"
          :data-current="item === year ? 'true' : 'false'"
          @click="chooseYear(item)"
        >
          <span class="g-year__pill">{{ item }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
