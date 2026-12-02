<script setup lang="ts">
import { useId } from "vue";
import Button from "./Button.vue";

const props = withDefaults(
  defineProps<{
    title?: string;
    submitLabel?: string;
    /** Текст ошибки входа. Поле остаётся у Field в слоте. */
    error?: string;
    /** disabled и loading не шлют submit. Ошибка вход не глушит. */
    state?: "disabled" | "loading";
  }>(),
  { title: "Вход в систему", submitLabel: "Войти" },
);

const emit = defineEmits<{ submit: [] }>();
const errorId = useId();

function onSubmit() {
  if (props.state === "disabled" || props.state === "loading") return;
  emit("submit");
}
</script>

<template>
  <form
    class="g-login"
    :aria-invalid="error ? 'true' : undefined"
    :aria-describedby="error ? errorId : undefined"
    @submit.prevent="onSubmit"
  >
    <div class="g-login__fields">
      <h1 v-if="title" class="g-login__title g-text-display-l">{{ title }}</h1>
      <slot />
      <p v-if="error" :id="errorId" class="g-login__error g-text-body-s" role="alert">{{ error }}</p>
    </div>
    <div class="g-login__submit">
      <slot name="submit">
        <Button family="primary" size="m" type="submit" :state="state">{{ submitLabel }}</Button>
      </slot>
    </div>
  </form>
</template>
