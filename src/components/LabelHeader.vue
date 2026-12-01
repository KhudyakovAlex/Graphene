<script setup lang="ts">
import Button from "./Button.vue";

withDefaults(
  defineProps<{
    label: string;
    type?: "primary" | "secondary";
    selected?: boolean;
    state?: "disabled";
    preview?: "default" | "hover" | "focus";
  }>(),
  { type: "primary", selected: false },
);

const emit = defineEmits<{
  select: [];
  close: [];
}>();
</script>

<template>
  <!-- :tabindex задан выражением. Плагин признаёт фокус только у литерала. -->
  <!-- eslint-disable-next-line vuejs-accessibility/interactive-supports-focus -->
  <div
    class="g-label-header"
    role="tab"
    :data-type="type"
    :data-selected="selected ? 'true' : 'false'"
    :data-state="state"
    :data-preview="preview"
    :aria-selected="selected"
    :aria-disabled="state === 'disabled' ? 'true' : undefined"
    :tabindex="state === 'disabled' ? -1 : 0"
    @click="state === 'disabled' ? undefined : emit('select')"
    @keydown.enter.prevent="state === 'disabled' ? undefined : emit('select')"
    @keydown.space.prevent="state === 'disabled' ? undefined : emit('select')"
  >
    <span class="g-text-body-l">{{ label }}</span>
    <Button
      class="g-label-header__close"
      family="windows"
      size="m"
      icon="close-large"
      :state="state === 'disabled' ? 'disabled' : undefined"
      aria-label="Закрыть вкладку"
      @click.stop="emit('close')"
    />
  </div>
</template>
