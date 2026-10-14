<script setup lang="ts">
defineProps<{ title?: string; body?: string }>();
</script>

<template>
  <div class="g-popover">
    <strong v-if="title">{{ title }}</strong>
    <p v-if="body">{{ body }}</p>
    <slot />
  </div>
</template>
