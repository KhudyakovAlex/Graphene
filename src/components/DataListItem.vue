<script setup lang="ts">
import Button from "./Button.vue";
import StatusMark from "./StatusMark.vue";

export type DataListState = "selected" | "disabled";
export type DataListPreview = "default" | "hover" | "focus";
export type DataListStatus = "success" | "warning" | "danger" | "info" | "neutral";

const props = withDefaults(
  defineProps<{
    title: string;
    supporting?: string;
    meta?: string;
    aside?: string;
    leading?: string;
    chevron?: boolean;
    status?: DataListStatus;
    statusLabel?: string;
    divider?: boolean;
    state?: DataListState;
    preview?: DataListPreview;
    /** Roving tabindex списка. Без пропа пункт сам решает 0 или -1. */
    tabIndex?: number;
  }>(),
  { chevron: false, divider: true },
);

const emit = defineEmits<{ select: [] }>();

function onSelect() {
  if (props.state === "disabled") return;
  emit("select");
}
</script>

<template>
  <!-- :tabindex задан выражением. Плагин признаёт фокус только у литерала. -->
  <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -->
  <div
    class="g-data-item"
    role="option"
    :data-state="state"
    :data-preview="preview"
    :tabindex="tabIndex == null ? (state === 'disabled' ? -1 : 0) : tabIndex"
    :aria-selected="state === 'selected' ? 'true' : 'false'"
    :aria-disabled="state === 'disabled' || undefined"
    @click="onSelect"
    @keydown.enter.prevent="onSelect"
    @keydown.space.prevent="onSelect"
  >
    <span v-if="leading" class="g-data-item__leading g-text-body-m">{{ leading }}</span>
    <Button
      v-if="chevron"
      family="icon"
      size="m"
      icon="caret-down"
      aria-label="Развернуть"
      @click.stop
    />
    <span class="g-data-item__content">
      <span class="g-data-item__title g-text-label-l">{{ title }}</span>
      <span v-if="supporting" class="g-data-item__supporting g-text-body-m">{{ supporting }}</span>
      <span v-if="meta" class="g-data-item__meta g-text-body-m">{{ meta }}</span>
    </span>
    <span v-if="aside" class="g-data-item__aside g-text-body-m">{{ aside }}</span>
    <span v-if="status" class="g-data-item__status">
      <StatusMark :type="status" :label="statusLabel" />
    </span>
    <span v-if="divider" class="g-data-item__line" aria-hidden="true" />
  </div>
</template>
