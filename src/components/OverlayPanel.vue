<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import Button from "./Button.vue";
import { cycleTab, focusInside, lockBodyScroll, pushOverlayLayer } from "./overlay-stack";

export type OverlayKind = "dialog" | "confirm" | "confirm-danger" | "form";

// Корень — Teleport, поэтому class витрины остаётся на слое, а не на якоре.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
  defineProps<{
    kind: OverlayKind;
    title: string;
    body: string;
    close?: boolean;
    cancel?: boolean;
    action?: boolean;
    cancelLabel?: string;
    actionLabel?: string;
    /** Inline preview mode without fixed fullscreen scrim (for showcase/testing). */
    inline?: boolean;
  }>(),
  {
    close: undefined,
    cancel: true,
    action: true,
    cancelLabel: "Отмена",
    actionLabel: undefined,
    inline: false,
  },
);

const emit = defineEmits<{ close: []; cancel: []; action: [] }>();

const showClose = computed(() =>
  props.kind === "confirm-danger" ? props.close === true : props.close !== false,
);
const scrimCloses = computed(() => props.kind !== "confirm-danger");
const resolvedActionLabel = computed(() => {
  if (props.actionLabel) return props.actionLabel;
  if (props.kind === "confirm-danger") return "Удалить";
  if (props.kind === "confirm") return "Подтвердить";
  if (props.kind === "form") return "Сохранить";
  return "Ок";
});

const rootEl = ref<HTMLElement | null>(null);
let releaseLayer: (() => void) | undefined;
let releaseScroll: (() => void) | undefined;
let trigger: HTMLElement | null = null;
let modal = false;

function rememberTrigger(): HTMLElement | null {
  const current = document.activeElement;
  if (!(current instanceof HTMLElement)) return null;
  if (current === document.body || current === document.documentElement) return null;
  return current;
}

function onLayerKeydown(event: KeyboardEvent) {
  const root = rootEl.value;
  if (!root) return;
  if (event.key === "Escape") {
    if (scrimCloses.value) emit("close");
    return;
  }
  if (event.key === "Tab") cycleTab(event, root);
}

onMounted(() => {
  if (props.inline) return;
  modal = true;
  trigger = rememberTrigger();
  releaseScroll = lockBodyScroll();
  releaseLayer = pushOverlayLayer(onLayerKeydown);
  if (rootEl.value) focusInside(rootEl.value);
});

onUnmounted(() => {
  if (!modal) return;
  releaseLayer?.();
  releaseScroll?.();
  releaseLayer = undefined;
  releaseScroll = undefined;
  if (trigger?.isConnected) trigger.focus();
  trigger = null;
});
</script>

<template>
  <Teleport to="body" :disabled="inline">
    <!-- Затемнение закрывается кликом. Модальный слой: фокус, Escape и блокировка скролла. -->
    <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
    <div
      ref="rootEl"
      v-bind="$attrs"
      :class="inline ? 'g-overlay g-overlay--inline' : 'g-overlay'"
      @click.self="scrimCloses && emit('close')"
    >
      <section class="g-panel" :data-kind="kind" role="dialog" :aria-modal="!inline" :aria-label="title">
        <header class="g-panel__head">
          <strong class="g-panel__title g-text-display-m">{{ title }}</strong>
          <Button
            v-if="showClose"
            family="windows"
            size="m"
            aria-label="Закрыть"
            @click="emit('close')"
          />
        </header>
        <p class="g-panel__body g-text-body-l">{{ body }}</p>
        <div v-if="kind === 'form'" class="g-panel__fields"><slot /></div>
        <footer v-if="$slots.actions || cancel || action" class="g-panel__foot">
          <slot name="actions">
            <Button v-if="cancel" family="secondary" size="m" @click="emit('cancel')">{{ cancelLabel }}</Button>
            <Button
              v-if="action"
              :family="kind === 'confirm-danger' ? 'danger' : 'primary'"
              size="m"
              @click="emit('action')"
            >
              {{ resolvedActionLabel }}
            </Button>
          </slot>
        </footer>
      </section>
    </div>
  </Teleport>
</template>
