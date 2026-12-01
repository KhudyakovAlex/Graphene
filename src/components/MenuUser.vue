<script setup lang="ts">
import Button from "./Button.vue";

withDefaults(
  defineProps<{
    label?: string;
    name?: string;
  }>(),
  { label: "Пользователь", name: "adminin" },
);
const emit = defineEmits<{ "sign-out": [] }>();
</script>

<template>
  <div class="g-menu-user">
    <div class="g-menu-user__label g-text-body-m">{{ label }}</div>
    <div class="g-menu-user__row">
      <div class="g-menu-user__name g-text-body-l">{{ name }}</div>
      <Button family="icon" size="l" icon="sign-out" aria-label="Выйти" @click="emit('sign-out')" />
    </div>
  </div>
</template>
