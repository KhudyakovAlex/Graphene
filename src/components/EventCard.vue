<script setup lang="ts">
defineProps<{ name: string; date: string; time: string; state?: "default" | "error" }>();
</script>

<template>
  <article class="g-event" :data-state="state ?? 'default'">
    <strong>{{ name }}</strong>
    <span>{{ date }} {{ time }}</span>
  </article>
</template>
