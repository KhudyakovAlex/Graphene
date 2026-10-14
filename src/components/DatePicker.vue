<script setup lang="ts">
import Field from "./Field.vue";
import Icon from "./Icon.vue";

defineProps<{ modelValue?: string; open?: boolean; disabled?: boolean; readOnly?: boolean }>();
defineEmits<{ "update:modelValue": [string]; "update:open": [boolean] }>();
</script>

<template>
  <div class="g-picker">
    <Field
      kind="text"
      :model-value="modelValue"
      placeholder="ДД.ММ.ГГГГ"
      helper="ДД.ММ.ГГГГ"
      :state="disabled ? 'disabled' : readOnly ? 'read-only' : 'default'"
      @update:model-value="$emit('update:modelValue', $event)"
    />
    <button class="g-button" data-family="icon" data-size="m" type="button" @click="$emit('update:open', !open)">
      <Icon name="calendar" />
    </button>
    <div v-if="open" class="g-picker__panel">
      <slot />
    </div>
  </div>
</template>
