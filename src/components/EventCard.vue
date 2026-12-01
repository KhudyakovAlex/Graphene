<script setup lang="ts">
withDefaults(
  defineProps<{
    name: string;
    date: string;
    time: string;
    state?: "default" | "error";
  }>(),
  { state: "default" },
);
</script>

<template>
  <article class="g-event" :data-state="state === 'error' ? 'error' : undefined">
    <p class="g-event__name g-text-body-m">{{ name }}</p>
    <div class="g-event__meta">
      <span class="g-text-body-s">{{ date }}</span>
      <span class="g-text-body-s">{{ time }}</span>
    </div>
  </article>
</template>
