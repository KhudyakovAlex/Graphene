<script setup lang="ts">
import Icon from "./Icon.vue";
import type { IconName } from "./icons";

defineProps<{
  title?: string;
  body?: string;
  icon?: IconName;
}>();
</script>

<template>
  <div
    class="g-popover"
    :class="{ 'g-popover--window': Boolean((title || $slots.header) && body && $slots.actions) }"
    role="dialog"
  >
    <template v-if="title || $slots.header">
      <header class="g-popover__head">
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
