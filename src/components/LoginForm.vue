<script setup lang="ts">
import Button from "./Button.vue";

withDefaults(
  defineProps<{
    title?: string;
    submitLabel?: string;
  }>(),
  { title: "Вход в систему", submitLabel: "Войти" },
);

const emit = defineEmits<{ submit: [] }>();
</script>

<template>
  <form class="g-login" @submit.prevent="emit('submit')">
    <div class="g-login__fields">
      <h1 v-if="title" class="g-login__title g-text-display-l">{{ title }}</h1>
      <slot />
    </div>
    <div class="g-login__submit">
      <slot name="submit">
        <Button family="primary" size="m" type="submit">{{ submitLabel }}</Button>
      </slot>
    </div>
  </form>
</template>
