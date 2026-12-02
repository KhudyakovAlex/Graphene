<script setup lang="ts">
import { computed, warn, watchEffect } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

type Family =
  | "primary"
  | "secondary"
  | "text"
  | "danger"
  | "danger-ghost"
  | "icon"
  | "arrow"
  | "windows";
type Size = "s" | "m" | "l";
type State = "disabled" | "loading";
type Preview = "default" | "hover" | "focus" | "pressed";

const props = withDefaults(
  defineProps<{
    family?: Family;
    size?: Size;
    state?: State;
    /** Заморозка колонки витрины. Живая кнопка берёт указатель из CSS. */
    preview?: Preview;
    direction?: "left" | "right" | "up" | "down";
    icon?: IconName;
    text?: boolean;
    /** В форме входа — submit. Остальные кнопки не отправляют форму. */
    type?: "button" | "submit" | "reset";
  }>(),
  { family: "primary", size: "m", direction: "left", text: true, type: "button" },
);

// DS_Graphene, 01 Button: сеты Button_arrow_S и Button_arrow_L, размера M нет.
watchEffect(() => {
  if (props.family === "arrow" && props.size === "m") {
    warn('[Graphene] Button family="arrow" has sizes "s" and "l" only; "m" is not in DS_Graphene.');
  }
});

const loading = computed(
  () =>
    props.family !== "arrow" &&
    props.family !== "windows" &&
    props.state === "loading",
);
// Стрелка и window не имеют Loading: проп не красит data-state и не глушит кнопку.
const paintedState = computed(() =>
  props.state === "loading" && !loading.value ? undefined : props.state,
);

const glyph = computed((): IconName | null => {
  if (loading.value) return null;
  if (props.family === "arrow") return `caret-${props.direction}`;
  if (props.family === "windows") return props.icon ?? (props.size === "s" ? "close" : "close-large");
  if (props.family === "icon") return props.icon ?? "map";
  return props.icon ?? null;
});

const showText = computed(
  () =>
    props.family !== "icon" &&
    props.family !== "arrow" &&
    props.family !== "windows" &&
    (props.family !== "secondary" || props.text),
);
const textStyle = computed(() => `g-text-button-${props.size}`);
</script>

<template>
  <button
    class="g-button"
    :class="textStyle"
    :type="type"
    :data-family="family"
    :data-size="size"
    :data-state="paintedState"
    :data-preview="preview"
    :disabled="paintedState === 'disabled' || loading"
    :aria-busy="loading ? 'true' : undefined"
  >
    <Icon v-if="loading" name="spinner" />
    <Icon v-if="glyph" :name="glyph" />
    <span v-if="showText" :class="[textStyle, { 'g-button__label': loading }]"><slot /></span>
  </button>
</template>
