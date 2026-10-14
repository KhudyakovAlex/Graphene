<script setup lang="ts">
defineProps<{ range: string }>();
</script>

<template>
  <section class="g-card">
    <slot />
    <footer>{{ range }}</footer>
  </section>
</template>
