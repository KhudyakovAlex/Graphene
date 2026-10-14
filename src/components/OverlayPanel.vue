<script setup lang="ts">
import { computed } from "vue";
import Icon from "./Icon.vue";

const props = withDefaults(
  defineProps<{
    kind: "dialog" | "confirm" | "confirm-danger" | "form";
    title: string;
    body: string;
    close?: boolean;
  }>(),
  { close: undefined },
);
const emit = defineEmits<{ close: [] }>();
const showClose = computed(() => props.kind !== "confirm-danger" && props.close !== false);
const scrimCloses = computed(() => props.kind !== "confirm-danger");
</script>

<template>
  <div class="g-overlay" @click.self="scrimCloses && emit('close')">
    <section class="g-panel" role="dialog" aria-modal="true">
      <header class="g-panel__head">
        <strong>{{ title }}</strong>
        <button v-if="showClose" class="g-button" data-family="icon" data-size="s" type="button" @click="emit('close')">
          <Icon name="close" />
        </button>
      </header>
      <p>{{ body }}</p>
      <div v-if="kind === 'form'" class="g-panel__fields"><slot /></div>
      <footer class="g-panel__foot">
        <slot name="actions" />
      </footer>
    </section>
  </div>
</template>
