<script setup lang="ts">
import { onMounted, onUnmounted, ref, useId } from "vue";
import Icon from "./Icon.vue";
import type { IconName } from "./icons";
import { pushPopoverLayer } from "./popover-dismiss";

defineProps<{
  title?: string;
  body?: string;
  icon?: IconName;
}>();

const emit = defineEmits<{ close: [] }>();

const labelId = useId();
const rootEl = ref<HTMLElement | null>(null);
let trigger: HTMLElement | null = null;
let releaseLayer: (() => void) | undefined;
let armed = false;

function rememberTrigger(): HTMLElement | null {
  const current = document.activeElement;
  if (!(current instanceof HTMLElement)) return null;
  if (current === document.body || current === document.documentElement) return null;
  if (rootEl.value?.contains(current)) return null;
  return current;
}

function containsTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Node)) return false;
  if (rootEl.value?.contains(target)) return true;
  if (trigger?.contains(target)) return true;
  return false;
}

function disarm(): void {
  if (!armed && !releaseLayer) return;
  armed = false;
  const release = releaseLayer;
  releaseLayer = undefined;
  release?.();
}

function requestClose(): void {
  if (!armed) return;
  disarm();
  emit("close");
}

function restoreFocus(): void {
  const back = trigger;
  trigger = null;
  if (!back?.isConnected) return;
  const active = document.activeElement;
  if (active === back) return;
  const inside = active instanceof Node && !!rootEl.value?.contains(active);
  const lost = !(active instanceof HTMLElement)
    || !active.isConnected
    || active === document.body
    || active === document.documentElement;
  if (inside || lost) back.focus();
}

onMounted(() => {
  trigger = rememberTrigger();
  armed = true;
  releaseLayer = pushPopoverLayer(containsTarget, requestClose);
});

onUnmounted(() => {
  disarm();
  restoreFocus();
});
</script>

<template>
  <div
    ref="rootEl"
    class="g-popover"
    :class="{ 'g-popover--window': Boolean((title || $slots.header) && body && $slots.actions) }"
    role="dialog"
    :aria-labelledby="title || $slots.header ? labelId : undefined"
    :aria-label="!(title || $slots.header) && body ? body : undefined"
  >
    <template v-if="title || $slots.header">
      <header :id="labelId" class="g-popover__head">
        <Icon v-if="icon" class="g-popover__icon" :name="icon" />
        <slot name="header">
          <strong class="g-popover__title g-text-display-s">{{ title }}</strong>
        </slot>
      </header>
      <hr class="g-popover__divider" />
    </template>
    <p v-if="body" class="g-popover__body g-text-body-m">{{ body }}</p>
    <slot />
    <footer v-if="$slots.actions" class="g-popover__actions">
      <slot name="actions" />
    </footer>
  </div>
</template>
