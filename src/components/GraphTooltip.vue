<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from "vue";

defineProps<{
  value: string;
  series: string;
  phase: string;
}>();

/** Tail of Union 623:733 on Graph_Tooltips master 241:10374. The tip sits 9.3462px under the body; the base is 10.792px. The 1px stroke is inside. Body corners are radius/control. */
const TIP = 9.3462;
const HALF = 5.396;
const HALF_IN = 4.8187;
const TIP_IN = 7.3462;
const STROKE = 1;

const body = ref<HTMLElement | null>(null);
const size = ref({ w: 0, h: 0 });
const radius = ref(2);
const shadowId = `g-graph-tip-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

let observer: ResizeObserver | undefined;

function read() {
  const el = body.value;
  if (!el) return;
  const box = el.getBoundingClientRect();
  const next = { w: box.width, h: box.height };
  if (next.w !== size.value.w || next.h !== size.value.h) size.value = next;
  const parsed = Number.parseFloat(getComputedStyle(el).getPropertyValue("--radius-control"));
  if (Number.isFinite(parsed) && parsed !== radius.value) radius.value = parsed;
}

function outline(w: number, h: number, r: number, inset: number, half: number, tip: number) {
  const left = inset;
  const top = inset;
  const right = w - inset;
  const bottom = h - inset;
  const rad = Math.max(0, Math.min(r - inset, (right - left) / 2, (bottom - top) / 2));
  const cx = w / 2;
  const tipY = h + tip;
  if (rad <= 0) {
    return `M${left} ${top}H${right}V${bottom}H${cx + half}L${cx} ${tipY}L${cx - half} ${bottom}H${left}Z`;
  }
  return `M${left + rad} ${top}H${right - rad}A${rad} ${rad} 0 0 1 ${right} ${top + rad}V${bottom - rad}A${rad} ${rad} 0 0 1 ${right - rad} ${bottom}H${cx + half}L${cx} ${tipY}L${cx - half} ${bottom}H${left + rad}A${rad} ${rad} 0 0 1 ${left} ${bottom - rad}V${top + rad}A${rad} ${rad} 0 0 1 ${left + rad} ${top}Z`;
}

onMounted(() => {
  read();
  if (!body.value || typeof ResizeObserver === "undefined") return;
  observer = new ResizeObserver(read);
  observer.observe(body.value);
});

onBeforeUnmount(() => observer?.disconnect());

const shape = computed(() => {
  const { w, h } = size.value;
  if (w <= 0 || h <= 0) return null;
  const outer = outline(w, h, radius.value, 0, HALF, TIP);
  const inner = outline(w, h, radius.value, STROKE, HALF_IN, TIP_IN);
  return {
    w,
    h: h + TIP,
    fill: outer,
    stroke: `${outer}${inner}`,
    filterX: -48,
    filterY: -48,
    filterW: w + 96,
    filterH: h + TIP + 96,
  };
});
</script>

<template>
  <span class="g-graph-tip">
    <svg
      v-if="shape"
      class="g-graph-tip__shape"
      :width="shape.w"
      :height="shape.h"
      :viewBox="`0 0 ${shape.w} ${shape.h}`"
      aria-hidden="true"
    >
      <defs>
        <filter
          :id="shadowId"
          filterUnits="userSpaceOnUse"
          :x="shape.filterX"
          :y="shape.filterY"
          :width="shape.filterW"
          :height="shape.filterH"
          color-interpolation-filters="sRGB"
        >
          <feDropShadow class="g-graph-tip__shadow" in="SourceAlpha" dx="0" dy="2" stdDeviation="3" result="near" />
          <feDropShadow class="g-graph-tip__shadow" in="SourceAlpha" dx="0" dy="8" stdDeviation="12" result="far" />
          <feMerge>
            <feMergeNode in="far" />
            <feMergeNode in="near" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g :filter="`url(#${shadowId})`">
        <path class="g-graph-tip__fill" :d="shape.fill" />
        <path class="g-graph-tip__stroke" fill-rule="evenodd" :d="shape.stroke" />
      </g>
    </svg>
    <span ref="body" class="g-graph-tip__body">
      <span class="g-graph-tip__value g-text-display-s">{{ value }}</span>
      <span class="g-graph-tip__series g-text-body-l">{{ series }}</span>
      <span class="g-graph-tip__phase g-text-body-s">{{ phase }}</span>
    </span>
  </span>
</template>
