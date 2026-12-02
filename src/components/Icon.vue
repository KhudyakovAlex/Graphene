<script setup lang="ts">
import { computed } from "vue";
import { resolveIcon, type IconName, type IconPath } from "./icons";

const props = defineProps<{
  name: IconName;
  /** Доступное имя. Пустое имя оставляет иконку декоративной. */
  label?: string;
}>();
const glyph = computed(() => resolveIcon(props.name));
const accessibleName = computed(() => props.label?.trim() ?? "");
const named = computed(() => accessibleName.value.length > 0);

function pathD(path: IconPath) {
  return typeof path === "string" ? path : path.d;
}

const d = computed(() => glyph.value.paths.map(pathD).join(" "));
</script>

<template>
  <svg
    class="g-icon"
    :class="{ 'g-icon--spin': name === 'spinner', 'g-icon--color': glyph.layers }"
    :viewBox="`0 0 ${glyph.w} ${glyph.h}`"
    :role="named ? 'img' : undefined"
    :aria-label="named ? accessibleName : undefined"
    :aria-hidden="named ? undefined : 'true'"
  >
    <template v-if="glyph.layers">
      <template v-for="(layer, index) in glyph.layers" :key="index">
        <rect
          v-if="layer.kind === 'rect'"
          :x="layer.x"
          :y="layer.y"
          :width="layer.w"
          :height="layer.h"
          :style="{ fill: `var(${layer.fill})` }"
        />
        <path v-else :d="layer.d" fill-rule="evenodd" :style="{ fill: `var(${layer.fill})` }" />
      </template>
    </template>
    <g v-else :transform="`translate(${glyph.ox} ${glyph.oy})`">
      <path
        :d="d"
        :pathLength="name === 'spinner' ? 100 : undefined"
        :fill="glyph.paint === 'stroke' ? 'none' : 'currentColor'"
        :fill-rule="glyph.paint === 'stroke' ? undefined : 'evenodd'"
        :stroke="glyph.paint === 'stroke' ? 'currentColor' : undefined"
        :stroke-width="glyph.strokeWidth"
        :stroke-linecap="glyph.strokeLinecap"
      />
    </g>
  </svg>
</template>
