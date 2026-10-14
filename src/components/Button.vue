<script setup lang="ts">
import { computed } from "vue";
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
type State = "default" | "hover" | "focus" | "disabled" | "pressed" | "loading";

const props = withDefaults(
  defineProps<{
    family?: Family;
    size?: Size;
    state?: State;
    direction?: "left" | "right" | "up" | "down";
    icon?: IconName;
  }>(),
  { family: "primary", size: "m", direction: "left" },
);

const loading = computed(
  () =>
    props.family !== "arrow" &&
    props.family !== "windows" &&
    props.state === "loading",
);
</script>

<template>
  <button
    class="g-button"
    type="button"
    :data-family="family"
    :data-size="size"
    :data-state="state"
    :disabled="state === 'disabled'"
    :aria-busy="loading ? 'true' : undefined"
  >
    <Icon v-if="loading" name="spinner" />
    <Icon v-else-if="family === 'arrow'" :name="`arrow-${direction}`" />
    <Icon v-else-if="family === 'windows'" name="window" />
    <Icon v-else-if="family === 'icon' && icon" :name="icon" />
    <span v-if="family !== 'icon' && family !== 'arrow' && family !== 'windows'">
      <slot />
    </span>
  </button>
</template>
