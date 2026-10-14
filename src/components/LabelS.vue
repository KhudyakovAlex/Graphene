<script setup lang="ts">
defineProps<{ name: "hand" | "astro" | "yes" | "no" }>();
</script>

<template>
  <span class="g-label" :data-name="name">{{ name }}</span>
</template>
